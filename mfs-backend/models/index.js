import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import Sequelize from "sequelize";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const basename = path.basename(__filename);
const env = process.env.NODE_ENV || "development";
const config = (await import("../config/config.cjs")).default[env];
const db = {};

let sequelize;
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    config,
  );
}

// Import models synchronously to ensure proper initialization
const modelFiles = fs.readdirSync(__dirname).filter((file) => {
  return (
    file.indexOf(".") !== 0 &&
    file !== basename &&
    file.slice(-3) === ".js" &&
    file.indexOf(".test.js") === -1
  );
});

// Initialize models
for (const file of modelFiles) {
  try {
    const modelModule = await import(`./${file}`);
    const model = modelModule.default(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
    console.log(`Successfully initialized model: ${model.name}`);
  } catch (error) {
    console.error(`Error initializing model from file ${file}:`, error);
  }
}

// Set up associations
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    console.log(`Setting up associations for ${modelName}`);
    db[modelName].associate(db);
  }
});

// Verify all models are properly initialized
console.log('Available models:', Object.keys(db));
db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Test database connection and model functionality
try {
  await sequelize.authenticate();
  console.log('Database connection has been established successfully.');
  
  // Test Member model functionality
  if (db.Member) {
    console.log('Testing Member model...');
    const testMember = await db.Member.findOne({
      where: { member_id: 'MID001' },
      raw: true
    });
    console.log('Member test result:', testMember);
  } else {
    console.error('Member model not found in db object');
  }
} catch (error) {
  console.error('Unable to connect to the database or test models:', error);
}

export default db;