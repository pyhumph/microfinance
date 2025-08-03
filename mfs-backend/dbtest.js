// db-test.js
const mysql = require("mysql2/promise");

async function testConnection() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST, // or your actual host
      user: process.env.DB_USER, // or your actual user
      password: process.env.DB_PASSWORD, // or your actual password
      database: process.env.DB_NAME, // or your actual db name
    });
    const [rows] = await connection.query("SELECT 1 + 1 AS solution");
    console.log("Database connection successful! Result:", rows[0].solution);
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Database connection failed:", err);
    process.exit(1);
  }
}

testConnection();
