require("dotenv").config();

// All DB credentials and secrets must be set in .env or cPanel environment variables
module.exports = {
  development: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: "mysql",
    pool: {
      max: 10, // Maximum number of connection instances
      min: 0,  // Minimum number of connection instances
      acquire: 60000, // Maximum time (ms) that pool will try to get connection before throwing error
      idle: 10000, // Maximum time (ms) that a connection can be idle before being released
    },
    logging: false, // Disable SQL logging to reduce console noise
    retry: {
      max: 3, // Maximum number of retries for a query
    },
  },
  test: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: "mysql",
    pool: {
      max: 5,
      min: 0,
      acquire: 60000,
      idle: 10000,
    },
    logging: false,
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: "mysql",
    pool: {
      max: 20, // Higher pool size for production
      min: 5,
      acquire: 60000,
      idle: 10000,
    },
    logging: false,
    retry: {
      max: 3,
    },
  },
};
