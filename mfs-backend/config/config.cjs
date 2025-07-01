require("dotenv").config();

module.exports = {
  development: {
    username: process.env.DB_USER || "devuser",
    password: process.env.DB_PASSWORD || "devpassword",
    database: process.env.DB_NAME || "mfs_db",
    host: process.env.DB_HOST || "localhost",
    dialect: "mysql",
  },
  test: {
    username: "devuser",
    password: "devpassword",
    database: "mfs_db",
    host: "127.0.0.1",
    dialect: "mysql",
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: "mysql",
  },
};
