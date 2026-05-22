import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let sequelize;

if (process.env.DATABASE_URL) {
  // Production environment configuration (e.g., PostgreSQL / MySQL connection string)
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres', // Or 'mysql' depending on deployment
    protocol: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    logging: false
  });
} else if (process.env.DB_HOST && process.env.DB_NAME) {
  // Structured database configuration (e.g., MySQL)
  sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT || 'mysql',
    port: process.env.DB_PORT || 3306,
    logging: false
  });
} else {
  // Local environment default: SQLite (zero-config, self-contained)
  const dbPath = path.join(__dirname, '..', 'portfolio.sqlite');
  console.log(`[Database] Initializing local SQLite database at: ${dbPath}`);
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: false
  });
}

export default sequelize;
