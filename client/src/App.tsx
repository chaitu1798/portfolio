import React, { useState, useEffect } from 'react';
import { 
  ExternalLink,
  CheckCircle,
  Layers,
  Code,
  Database,
  ArrowUp
} from 'lucide-react';
import confetti from 'canvas-confetti';
import TiltCard from './components/TiltCard';
import Terrain3D from './components/Terrain3D';

// API URL helper: relative path in production, absolute in development
const API_BASE = import.meta.env.DEV ? 'http://localhost:5000/api' : '/api';

interface ProjectData {
  id: number;
  title: string;
  description: string;
  tags: string;
  githubLink: string;
  demoLink: string;
  image: string;
  category: string;
}

interface StatsData {
  projects: number;
  experience: string;
  skillsCount: number;
  certifications: number;
  cgpa: string;
}

// Custom SVG Icons to avoid lucide versioning issues
const Github = ({ size = 20, ...props }: { size?: number } & React.SVGProps<SVGSVGElement>) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    stroke="currentColor" 
    strokeWidth="2" 
    fill="none" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
);

const Linkedin = ({ size = 20, ...props }: { size?: number } & React.SVGProps<SVGSVGElement>) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    stroke="currentColor" 
    strokeWidth="2" 
    fill="none" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
    <rect x="2" y="9" width="4" height="12"></rect>
    <circle cx="4" cy="4" r="2"></circle>
  </svg>
);

export function App() {
  // Mobile nav state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  // Data fetching states
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [stats, setStats] = useState<StatsData>({
    projects: 3,
    experience: "2 Internships",
    skillsCount: 15,
    certifications: 2,
    cgpa: "7.82/10"
  });
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectError, setProjectError] = useState(false);

  // Contact form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  // Scroll to top button visibility state
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Fetch projects and stats on mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoadingProjects(true);
        const res = await fetch(`${API_BASE}/projects`);
        if (!res.ok) throw new Error('Failed to fetch projects');
        const data = await res.json();
        setProjects(data);
        setProjectError(false);
      } catch (err) {
        console.error('Error loading projects:', err);
        setProjectError(true);
      } finally {
        setLoadingProjects(false);
      }
    };

    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE}/stats`);
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.warn('Could not fetch real-time stats, using local defaults', err);
      }
    };

    fetchProjects();
    fetchStats();
  }, []);

  // Custom Intersection Observer for Scroll Animations & Active Nav Tracking
  useEffect(() => {
    const revealElements = document.querySelectorAll('.reveal');
    
    const observerOptions = {
      root: null,
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    };

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    }, observerOptions);

    revealElements.forEach((el) => revealObserver.observe(el));

    // Scroll to Top visibility logic
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }

      // Track active section for navbar highlighting
      const sections = ['home', 'about', 'services', 'works', 'timeline', 'contact'];
      const scrollPos = window.scrollY + 200;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      revealElements.forEach((el) => revealObserver.unobserve(el));
      window.removeEventListener('scroll', handleScroll);
    };
  }, [projects]);

  // Handle contact form submission
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitting(true);
    setFormError('');

    try {
      const res = await fetch(`${API_BASE}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      // Trigger celebration confetti
      confetti({
        particleCount: 180,
        spread: 90,
        origin: { y: 0.55 },
        colors: ['#F86D09', '#EFA649', '#9DA9CE', '#ffffff']
      });

      setFormSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });

      // Auto-hide success message after 5 seconds
      setTimeout(() => setFormSuccess(false), 5000);
    } catch (err: any) {
      setFormError(err.message || 'Connection to server failed.');
    } finally {
      setFormSubmitting(false);
    }
  };

  // Helper to render sunset/gold gradients matching tech category
  const getProjectGradient = (imageName: string) => {
    switch (imageName) {
      case 'dairy_inventory_system':
        return 'linear-gradient(135deg, #0f0c20 0%, #20100a 60%, #F86D09 100%)';
      case 'school_website_portal':
        return 'linear-gradient(135deg, #090e24 0%, #151a35 60%, #EFA649 100%)';
      case 'android_news_app':
        return 'linear-gradient(135deg, #051614 0%, #0d2c20 60%, #10b981 100%)';
      default:
        return 'linear-gradient(135deg, #180909 0%, #300d11 60%, #ff4b4b 100%)';
    }
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      
      {/* 1. GLASSMORPHIC TOP HEADER */}
      <header className="portfolio-header">
        <div className="header-container">
          <a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home'); }} className="logo-brand">
            Chaitanya<span className="logo-dot">.</span>
          </a>

          {/* Desktop Nav Links */}
          <nav>
            <ul className="nav-menu">
              <li><a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home'); }} className={`nav-link ${activeSection === 'home' ? 'active' : ''}`}>Intro</a></li>
              <li><a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }} className={`nav-link ${activeSection === 'about' ? 'active' : ''}`}>About</a></li>
              <li><a href="#services" onClick={(e) => { e.preventDefault(); scrollToSection('services'); }} className={`nav-link ${activeSection === 'services' ? 'active' : ''}`}>Services</a></li>
              <li><a href="#works" onClick={(e) => { e.preventDefault(); scrollToSection('works'); }} className={`nav-link ${activeSection === 'works' ? 'active' : ''}`}>Works</a></li>
              <li><a href="#timeline" onClick={(e) => { e.preventDefault(); scrollToSection('timeline'); }} className={`nav-link ${activeSection === 'timeline' ? 'active' : ''}`}>History</a></li>
              <li><a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }} className={`nav-link ${activeSection === 'contact' ? 'active' : ''}`}>Contact</a></li>
            </ul>
          </nav>

          {/* Hamburger Icon */}
          <button 
            className={`burger-button ${mobileMenuOpen ? 'open' : ''}`} 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            <span className="burger-line"></span>
            <span className="burger-line"></span>
            <span className="burger-line"></span>
          </button>
        </div>
      </header>

      {/* 2. MOBILE NAV OVERLAY */}
      <div className={`mobile-nav-overlay ${mobileMenuOpen ? 'open' : ''}`}>
        <ul className="mobile-nav-menu">
          <li><a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home'); }} className="mobile-nav-link">Introduction</a></li>
          <li><a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }} className="mobile-nav-link">About Me</a></li>
          <li><a href="#services" onClick={(e) => { e.preventDefault(); scrollToSection('services'); }} className="mobile-nav-link">Core Skills</a></li>
          <li><a href="#works" onClick={(e) => { e.preventDefault(); scrollToSection('works'); }} className="mobile-nav-link">Creative Works</a></li>
          <li><a href="#timeline" onClick={(e) => { e.preventDefault(); scrollToSection('timeline'); }} className="mobile-nav-link">My Timeline</a></li>
          <li><a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }} className="mobile-nav-link">Get in Touch</a></li>
        </ul>
      </div>

      {/* 3. MAIN PORTFOLIO SECTIONS */}
      <main>
        
        {/* SECTION A: HERO / INTRO */}
        <section id="home" className="section hero-section reveal active">
          {/* Animated interactive 3D terrain container */}
          <div className="hero-interactive-terrain">
            <Terrain3D />
          </div>
          
          <div className="hero-grid" style={{ zIndex: 5, position: 'relative' }}>
            {/* Left intro copy */}
            <div>
              <span className="badge-header">-- Introduction</span>
              <h1 className="hero-heading">
                IT undergraduate and developer based in India.
              </h1>
              <p style={{ fontSize: '1.15rem', lineHeight: 1.8, marginBottom: '2rem' }}>
                Currently pursuing my B.Tech in Information Technology at Vignan's Institute of IT, Visakhapatnam. Maintaining a CGPA of <strong style={{ color: 'var(--secondary)' }}>7.82</strong>, I engineer highly responsive, modular React web applications and clean, data-driven Java Android apps using MVVM patterns and SQLite/Firebase backends.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', borderLeft: '3px solid var(--primary)', paddingLeft: '1.25rem', margin: '2rem 0' }}>
                <h2 style={{ fontSize: '1.45rem', color: '#fff', fontFamily: 'var(--font-sans)', fontWeight: 700 }}>Chaitanya Kandregula</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--tertiary)', fontWeight: 600, letterSpacing: '0.5px' }}>Full-Stack Web & Android Developer</p>
              </div>

              {/* Direct Story link and SVG Social badges */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem' }}>
                <a onClick={() => scrollToSection('about')} className="story-link">
                  My Story <span className="story-arrow">→</span>
                </a>

                <div className="social-badges">
                  <a href="https://github.com/chaitanyakandregula" target="_blank" rel="noreferrer" className="icon-badge" aria-label="GitHub Profile">
                    <Github size={20} />
                  </a>
                  <a href="https://linkedin.com/in/chaitanyakandregula" target="_blank" rel="noreferrer" className="icon-badge" aria-label="LinkedIn Profile">
                    <Linkedin size={20} />
                  </a>
                </div>
              </div>
            </div>

            {/* Right frame illustration with gold accents */}
            <div className="hero-portrait-wrapper">
              <div className="hero-circle-accent"></div>
              <div style={{ 
                width: '280px', 
                height: '280px', 
                borderRadius: '50%',
                background: 'linear-gradient(135deg, rgba(248,109,9,0.12) 0%, rgba(239,166,73,0.12) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '5px solid var(--secondary)',
                boxShadow: '0 15px 45px rgba(0, 0, 0, 0.45), 0 0 30px rgba(239, 166, 73, 0.18)',
                zIndex: 2,
                overflow: 'hidden',
                position: 'relative'
              }}>
                {/* Geometric headshot wireframe icon centered over glow */}
                <svg viewBox="0 0 100 100" width="160" height="160" fill="none" stroke="var(--primary)" strokeWidth="2.5">
                  <circle cx="50" cy="35" r="18" />
                  <path d="M20 85c0-15 12-25 30-25s30 10 30 25" strokeLinecap="round" />
                  <path d="M50 10 L50 2 M90 50 L98 50 M10 50 L2 50 M50 90 L50 98" stroke="var(--tertiary)" strokeWidth="0.8" strokeDasharray="3 3" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION B: ABOUT / QUOTE */}
        <section id="about" className="section reveal">
          <span className="badge-header">-- My Story</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '4rem', alignItems: 'center', marginTop: '1.5rem' }}>
            
            {/* Main Bio Quote */}
            <div>
              <p className="font-serif" style={{ 
                fontSize: 'clamp(1.5rem, 3.5vw, 2.25rem)', 
                fontStyle: 'italic', 
                color: 'var(--secondary)', 
                lineHeight: 1.5,
                fontWeight: 400
              }}>
                "You can't use up creativity. The more you use, the more you have to engineer elegant solutions."
              </p>
              <p style={{ marginTop: '2rem', fontSize: '1.05rem', lineHeight: 1.8 }}>
                I am highly passionate about coding, algorithms, and modular design. My approach is centered on crafting clean, semantic user experiences and optimizing application database backends to execute queries swiftly. Whether building a full-stack dashboard or developing Java Android APIs, I strive to implement clean architecture patterns.
              </p>
            </div>

            {/* Testimonial Frosted Card */}
            <div className="testimonial-card">
              <p style={{ fontStyle: 'italic', fontSize: '0.92rem', color: '#fff', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                "Chaitanya excels at breaking down complex tasks into clean, reusable component files. His development speed, technical diligence in engineering MVVM design patterns, and SQL structures are exemplary."
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  width: '45px', 
                  height: '45px', 
                  borderRadius: '50%', 
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid var(--secondary)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}>
                  <svg viewBox="0 0 100 100" width="24" height="24" fill="none" stroke="var(--secondary)" strokeWidth="3">
                    <circle cx="50" cy="35" r="18" />
                    <path d="M20 85c0-15 12-25 30-25s30 10 30 25" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <h4 style={{ fontSize: '0.9rem', color: '#fff', fontFamily: 'var(--font-sans)', fontWeight: 700 }}>Jacob Warne</h4>
                  <p style={{ fontSize: '0.72rem', color: 'var(--tertiary)', fontWeight: 500 }}>Lead Technical Advisor</p>
                </div>
              </div>
            </div>
          </div>

          {/* DYNAMIC METRIC COUNTERS */}
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-num">{stats.projects}</div>
              <div className="stat-label">Core Projects</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">2</div>
              <div className="stat-label">Internships</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">7.82</div>
              <div className="stat-label">Cumulative CGPA</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">{stats.certifications}</div>
              <div className="stat-label">Certifications</div>
            </div>
          </div>
        </section>

        {/* SECTION C: SERVICES / ROLE CARDS */}
        <section id="services" className="section reveal">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <span className="badge-header">-- My Services</span>
            <h2 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>Specialized Fields</h2>
          </div>

          <div className="roles-grid">
            {/* Role 1: Full-Stack Web */}
            <TiltCard maxTilt={8} scale={1.03}>
              <div className="role-card role-card-1">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="role-badge">
                    <Code size={12} /> Web
                  </div>
                  <Code size={30} style={{ opacity: 0.7 }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.45rem', marginBottom: '0.8rem', color: '#fff' }}>Full-Stack Web</h3>
                  <p className="role-desc">
                    Building robust, fully custom web pages in React/Next.js integrated cleanly with responsive Node.js Express server endpoints and structured databases.
                  </p>
                </div>
              </div>
            </TiltCard>

            {/* Role 2: Android Engineer */}
            <TiltCard maxTilt={8} scale={1.03}>
              <div className="role-card role-card-2">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="role-badge">
                    <Layers size={12} /> Native App
                  </div>
                  <Layers size={30} style={{ opacity: 0.7 }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.45rem', marginBottom: '0.8rem', color: '#fff' }}>Android Engineer</h3>
                  <p className="role-desc">
                    Crafting modular, high-performance Android applications in Java utilizing the latest Android SDK, Retrofit client calls, and strict MVVM patterns.
                  </p>
                </div>
              </div>
            </TiltCard>

            {/* Role 3: Database Designer */}
            <TiltCard maxTilt={8} scale={1.03}>
              <div className="role-card role-card-3">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="role-badge">
                    <Database size={12} /> DBMS
                  </div>
                  <Database size={30} style={{ opacity: 0.7 }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.45rem', marginBottom: '0.8rem', color: '#fff' }}>Database Designer</h3>
                  <p className="role-desc">
                    Structuring fast, highly relational database schemas in SQLite/MySQL utilizing modern ORMs like Sequelize and setting up real-time Firebase listeners.
                  </p>
                </div>
              </div>
            </TiltCard>
          </div>
        </section>

        {/* SECTION D: PROJECTS PORTFOLIO */}
        <section id="works" className="section reveal">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '3rem' }}>
            <div>
              <span className="badge-header">-- Portfolio</span>
              <h2 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>Selected Projects</h2>
            </div>
            <p style={{ maxWidth: '400px', fontSize: '0.95rem' }}>
              Fetched in real-time from our SQLite database server. These show a history of custom, production-ready coding implementations.
            </p>
          </div>

          {loadingProjects ? (
            <p className="pulse-element" style={{ textAlign: 'center', padding: '4rem', color: 'var(--primary)', fontWeight: 600 }}>
              Resolving projects from local Express server database...
            </p>
          ) : projectError ? (
            <div style={{ textAlign: 'center', padding: '4rem' }}>
              <p style={{ marginBottom: '1.5rem' }}>Could not load database records.</p>
              <button onClick={() => window.location.reload()} className="carlos-btn">Retry Connection</button>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map((project) => (
                <TiltCard key={project.id} maxTilt={6} scale={1.02}>
                  <div className="project-card">
                    {/* Project Graphic Header */}
                    <div 
                      className="project-img-container"
                      style={{ background: getProjectGradient(project.image) }}
                    >
                      <div className="project-img-overlay"></div>
                      <span className="project-category-badge">{project.category}</span>
                      <span className="project-graphics-text">{project.title}</span>
                    </div>

                    {/* Information Box */}
                    <div className="project-info">
                      <div>
                        <h4 style={{ fontSize: '1.2rem', color: '#fff', marginBottom: '0.8rem' }}>{project.title}</h4>
                        <p style={{ fontSize: '0.88rem', color: 'var(--text-body)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                          {project.description}
                        </p>
                        
                        {/* Interactive Tag badges */}
                        <div className="project-tags">
                          {project.tags.split(',').map((tag, tIdx) => (
                            <span key={tIdx} className="project-tag">
                              {tag.trim()}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Code Repos Links */}
                      <div className="project-links">
                        <a 
                          href={project.githubLink} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="project-link"
                        >
                          <Github size={15} /> GitHub
                        </a>
                        {project.demoLink && (
                          <a 
                            href={project.demoLink} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="project-link project-link-primary"
                          >
                            <ExternalLink size={15} /> Live Demo
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          )}
        </section>

        {/* SECTION E: EXPERIENCE & ACADEMICS TIMELINE */}
        <section id="timeline" className="section reveal">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span className="badge-header">-- Biography</span>
            <h2 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>Timeline & Experience</h2>
          </div>

          <div className="timeline-grid">
            
            {/* Left: Professional History */}
            <div>
              <h3 className="timeline-column-title">Professional History</h3>
              <div className="timeline-list">
                
                <div className="timeline-item">
                  <div className="timeline-meta">Jun 2025 - Jul 2025</div>
                  <h4 className="timeline-title">Web Development Intern</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', marginBottom: '0.6rem', fontWeight: 600 }}>ApexPlanet Software Pvt. Ltd. | Visakhapatnam</div>
                  <p className="timeline-desc">
                    Developed responsive, dynamic frontend components in HTML, CSS, and JavaScript. Achieved 100% cross-device compatibility and optimized UI renderings. Collaborated in Agile environments using Git branch merging mechanisms.
                  </p>
                </div>

                <div className="timeline-item">
                  <div className="timeline-meta">Jan 2025 - Mar 2025</div>
                  <h4 className="timeline-title">Android Developer Virtual Intern</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', marginBottom: '0.6rem', fontWeight: 600 }}>Google for Developers | AICTE EduSkills</div>
                  <p className="timeline-desc">
                    Constructed modular native Android applications using Java and Material Design, strictly adhering to MVVM design architecture patterns. Integrated asynchronous REST APIs to fetch and dynamically render content.
                  </p>
                </div>

              </div>
            </div>

            {/* Right: Academic Qualifications */}
            <div>
              <h3 className="timeline-column-title">Academic History</h3>
              <div className="timeline-list">
                
                <div className="timeline-item">
                  <div className="timeline-meta">2023 - 2027 (Ongoing)</div>
                  <h4 className="timeline-title">B.Tech in Information Technology</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', marginBottom: '0.6rem', fontWeight: 600 }}>Vignan's Institute of Information Technology | Visakhapatnam</div>
                  <p className="timeline-desc">
                    Currently pursuing B.Tech third year. Core coursework covers Data Structures & Algorithms, Object-Oriented Programming (OOP) in Java/Python, and Relational Database Systems. Maintaining a cumulative CGPA of **7.82/10**.
                  </p>
                </div>

                <div className="timeline-item">
                  <div className="timeline-meta">Verified Credentials</div>
                  <h4 className="timeline-title">Technical Certifications</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--secondary)', marginBottom: '0.6rem', fontWeight: 600 }}>Academic Achievements</div>
                  <p className="timeline-desc" style={{ marginBottom: '0.4rem' }}>
                    • <strong>NVIDIA Academy:</strong> AI for All - Fundamentals & Practical Generative AI (Oct 2025)
                  </p>
                  <p className="timeline-desc">
                    • <strong>Cisco Networking Academy:</strong> Python Essentials 1 & 2 (Mar 2025)
                  </p>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* SECTION F: CONTACT FORM & ESTIMATION */}
        <section id="contact" className="section reveal">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span className="badge-header">-- Estimate your project</span>
            <h2 style={{ fontSize: '2.2rem', marginTop: '0.5rem' }}>Get in Touch</h2>
          </div>

          <div className="glass-card" style={{ maxWidth: '850px', margin: '0 auto' }}>
            {formSuccess ? (
              <div style={{ textAlign: 'center', padding: '3.5rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ 
                  width: '70px', 
                  height: '70px', 
                  borderRadius: '50%', 
                  background: 'rgba(248, 109, 9, 0.08)',
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  border: '2px solid var(--primary)',
                  boxShadow: '0 0 20px rgba(248, 109, 9, 0.2)'
                }}>
                  <CheckCircle size={35} style={{ color: 'var(--primary)' }} />
                </div>
                <h3 style={{ fontSize: '1.5rem', color: '#fff', fontFamily: 'var(--font-sans)', fontWeight: 700 }}>Collaboration Logged!</h3>
                <p style={{ color: 'var(--text-body)', fontSize: '1rem', maxWidth: '500px', lineHeight: 1.7 }}>
                  Thank you! Your inquiry details have been saved successfully to our SQLite backend. I will review it and follow up with you.
                </p>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="carlos-form-grid">
                
                {formError && (
                  <div style={{ 
                    padding: '1rem', 
                    background: 'rgba(239, 68, 68, 0.08)', 
                    border: '1px solid rgba(239, 68, 68, 0.2)', 
                    borderRadius: '8px', 
                    color: '#fca5a5', 
                    fontSize: '0.85rem' 
                  }}>
                    {formError}
                  </div>
                )}

                <div className="carlos-form-row">
                  <div className="carlos-field">
                    <input 
                      type="text" 
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="carlos-input"
                      placeholder="What's your name? *"
                    />
                  </div>
                  <div className="carlos-field">
                    <input 
                      type="email" 
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className="carlos-input"
                      placeholder="Your fancy email address *"
                    />
                  </div>
                </div>

                <div className="carlos-field">
                  <input 
                    type="text" 
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="carlos-input"
                    placeholder="Subject line of collaboration *"
                  />
                </div>

                <div className="carlos-field">
                  <textarea 
                    name="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={handleInputChange}
                    className="carlos-input"
                    placeholder="Tell me about your project or inquiry details... *"
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                  <button 
                    type="submit" 
                    disabled={formSubmitting}
                    className="carlos-btn carlos-btn-active"
                    style={{ width: 'fit-content' }}
                  >
                    {formSubmitting ? 'Submitting Form...' : 'Submit Message'}
                  </button>
                </div>

              </form>
            )}
          </div>
        </section>

      </main>

      {/* 4. MODERN SLIM FOOTER */}
      <footer className="portfolio-footer">
        <div className="footer-container">
          <div style={{ textAlign: 'left' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.03em' }}>
              Chaitanya<span style={{ color: 'var(--primary)' }}>.</span>
            </span>
            <p style={{ fontSize: '0.75rem', color: 'var(--tertiary)', marginTop: '0.4rem' }}>
              &copy; 2026. Structuring elegant full-stack solutions.
            </p>
          </div>

          <ul className="footer-links">
            <li><a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home'); }} className="footer-link">Intro</a></li>
            <li><a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }} className="footer-link">About</a></li>
            <li><a href="#services" onClick={(e) => { e.preventDefault(); scrollToSection('services'); }} className="footer-link">Services</a></li>
            <li><a href="#works" onClick={(e) => { e.preventDefault(); scrollToSection('works'); }} className="footer-link">Works</a></li>
            <li><a href="#contact" onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }} className="footer-link">Contact</a></li>
          </ul>
        </div>
      </footer>

      {/* FLOATING SCROLL TO TOP BUTTON */}
      <button 
        className={`social-circle ${showScrollTop ? 'pulse-element' : ''}`}
        style={{ 
          position: 'fixed', 
          bottom: '2rem', 
          right: '2rem', 
          zIndex: 100, 
          background: 'var(--bg-card)', 
          border: '1px solid var(--primary)', 
          opacity: showScrollTop ? 1 : 0, 
          pointerEvents: showScrollTop ? 'auto' : 'none',
          cursor: 'pointer',
          color: 'var(--primary)',
          width: '45px',
          height: '45px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          boxShadow: '0 5px 15px rgba(248, 109, 9, 0.15)',
          transition: 'all 0.3s ease'
        }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top of page"
      >
        <ArrowUp size={18} />
      </button>

    </div>
  );
}

export default App;
