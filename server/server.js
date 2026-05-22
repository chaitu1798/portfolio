import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import sequelize from './config/db.js';
import { Project, Message } from './models/models.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API: Get all projects
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.findAll({
      order: [['id', 'ASC']]
    });
    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// API: Submit a contact form message
app.post('/api/messages', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const newMessage = await Message.create({ name, email, subject, message });
    console.log(`[Contact Form] Message received from ${name} (${email}): ${subject}`);
    res.status(201).json({ success: true, data: newMessage });
  } catch (error) {
    console.error('Error saving contact message:', error);
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ error: 'Invalid email address format' });
    }
    res.status(500).json({ error: 'Failed to save contact message' });
  }
});

// API: Resume statistics
app.get('/api/stats', async (req, res) => {
  try {
    const projectCount = await Project.count();
    res.json({
      projects: projectCount,
      experience: "2 Internships",
      skillsCount: 15,
      certifications: 2,
      cgpa: "7.82/10"
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ error: 'Failed to get stats' });
  }
});

// Serve frontend static build files in production mode
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDistPath));

// Fallback to React app router in production
app.get('*', (req, res, next) => {
  // If request is for an API endpoint, do not serve HTML
  if (req.path.startsWith('/api/')) {
    return next();
  }
  res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
    if (err) {
      // If index.html doesn't exist, we are probably in development
      res.status(404).send('Backend is running. Frontend build not found.');
    }
  });
});

// Database Sync & Server Start
async function startServer() {
  try {
    console.log('[Database] Checking connection status...');
    await sequelize.authenticate();
    console.log('[Database] Connection verified. Syncing schemas...');
    
    // Sync schemas (creates tables if they do not exist)
    await sequelize.sync();
    console.log('[Database] Synchronization complete.');

    app.listen(PORT, () => {
      console.log(`[Server] Express server running on port ${PORT}`);
      console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
}

startServer();
