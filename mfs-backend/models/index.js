import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";
import Sequelize from "sequelize";

// Import config synchronously
import configModule from "../config/config.cjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const env = process.env.NODE_ENV || "development";
const config = configModule[env];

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

// Explicitly import all models
import form from "./form.js";
import group from "./group.js";
import member from "./member.js";
import loan from "./loan.js";
import guarantor from "./guarantor.js";
import loanGuarantor from "./loanGuarantor.js";
import repayment from "./repayment.js";
import penalty from "./penalty.js";
import repaymentSchedule from "./repaymentSchedule.js";
import user from "./user.js";

// Initialize models
const models = [
  { name: 'form', module: form },
  { name: 'group', module: group },
  { name: 'member', module: member },
  { name: 'loan', module: loan },
  { name: 'guarantor', module: guarantor },
  { name: 'loan_guarantor', module: loanGuarantor },
  { name: 'repayment', module: repayment },
  { name: 'penalty', module: penalty },
  { name: 'repayment_schedule', module: repaymentSchedule },
  { name: 'user', module: user }
];

models.forEach(({ name, module }) => {
  try {
    const model = module(sequelize, Sequelize.DataTypes);
    db[name] = model;
  } catch (error) {
    console.error(`Error initializing model ${name}:`, error);
  }
});

// Set up associations
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// Verify all models are properly initialized
console.log("Available models:", Object.keys(db));
db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
