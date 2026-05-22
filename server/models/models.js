import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

// Project Model
export const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  tags: {
    type: DataTypes.STRING, // Store as comma-separated values (e.g. "Next.js,Firebase,TypeScript")
    allowNull: false
  },
  githubLink: {
    type: DataTypes.STRING,
    allowNull: true
  },
  demoLink: {
    type: DataTypes.STRING,
    allowNull: true
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true
  },
  category: {
    type: DataTypes.STRING, // "Full-Stack", "Android", "Frontend", etc.
    allowNull: false,
    defaultValue: "Web"
  }
}, {
  timestamps: true
});

// Contact Message Model
export const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  subject: {
    type: DataTypes.STRING,
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  timestamps: true
});

export default {
  Project,
  Message
};
