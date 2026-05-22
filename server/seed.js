import sequelize from './config/db.js';
import { Project } from './models/models.js';

const initialProjects = [
  {
    title: "Dairy Inventory Management System",
    description: "Engineered a full-stack real-time inventory tracking platform managing 10+ product categories with role-based authentication. Developed 15+ reusable TypeScript React components, reducing code redundancy and enhancing UI consistency. Configured real-time Firestore listeners to synchronize stock levels instantly across clients without page reloads.",
    tags: "Next.js,Firebase,TypeScript,React,Firestore",
    githubLink: "https://github.com/chaitanyakandregula",
    demoLink: "",
    image: "dairy_inventory_system",
    category: "Full-Stack"
  },
  {
    title: "School Website Portal",
    description: "Designed and deployed a responsive educational portal featuring structured content sections and optimized load times. Integrated interactive elements including Google Maps embeds and responsive contact forms to boost user engagement.",
    tags: "HTML5,CSS3,JavaScript,Git",
    githubLink: "https://github.com/chaitanyakandregula",
    demoLink: "",
    image: "school_website_portal",
    category: "Web"
  },
  {
    title: "Modular Android News App",
    description: "Built modular Android application using Java and Material Design, adhering strictly to MVVM architecture patterns. Integrated asynchronous REST APIs via Retrofit to fetch and render dynamic JSON content, elevating application functionality. Managed source code via Git, demonstrating strong self-management and remote workflow capabilities.",
    tags: "Java,Android SDK,Retrofit,MVVM,Material Design",
    githubLink: "https://github.com/chaitanyakandregula",
    demoLink: "",
    image: "android_news_app",
    category: "Android"
  }
];

async function seedDatabase() {
  try {
    console.log("[Database] Connecting to database...");
    await sequelize.authenticate();
    console.log("[Database] Connection established successfully.");

    // Sync models (force: true drops existing tables and recreates them)
    console.log("[Database] Syncing database models (recreating tables)...");
    await sequelize.sync({ force: true });
    console.log("[Database] Database synced.");

    // Bulk insert projects
    console.log("[Database] Seeding projects...");
    await Project.bulkCreate(initialProjects);
    console.log("[Database] Seeding complete!");

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error("[Database] Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
