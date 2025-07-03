import mysql from "mysql2/promise";

const ROOT_USER = "root";
const ROOT_PASSWORD = ""; 
const DB_HOST = "localhost";

const NEW_USER = "devuser";
const NEW_PASSWORD = "devpassword";
const NEW_DATABASE = "mfs_db";

async function setupDatabase() {
  const connection = await mysql.createConnection({
    host: DB_HOST,
    user: ROOT_USER,
    password: ROOT_PASSWORD,
  });

  console.log("Connected to MySQL as root...");

  // Create user
  await connection.query(`CREATE USER IF NOT EXISTS '${NEW_USER}'@'localhost' IDENTIFIED BY '${NEW_PASSWORD}'`);
  console.log(`User '${NEW_USER}' created or already exists.`);

  // Create database
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${NEW_DATABASE}\``);
  console.log(`Database '${NEW_DATABASE}' created or already exists.`);

  // Grant privileges
  await connection.query(`GRANT ALL PRIVILEGES ON \`${NEW_DATABASE}\`.* TO '${NEW_USER}'@'localhost'`);
  await connection.query(`FLUSH PRIVILEGES`);
  console.log(`Granted privileges on '${NEW_DATABASE}' to '${NEW_USER}'.`);

  await connection.end();
  console.log("Setup complete.");
}

setupDatabase().catch((err) => {
  console.error("Error setting up the database:", err);
  process.exit(1);
});
