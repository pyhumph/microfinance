import mysql from "mysql2/promise";

const connection = mysql.createPool({
  host: "localhost",
  user: "devuser",
  password: "devpassword",
  database: "mfs_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default connection;
