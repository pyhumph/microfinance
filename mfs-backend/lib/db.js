import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "mfs@devuser",
  password: process.env.DB_PASSWORD || "mfs@devpassword",
  database: process.env.DB_NAME || "mfs_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default {
  async query(sql, params) {
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async execute(sql, params) {
    const [result] = await pool.execute(sql, params);
    return result;
  },

  async getConnection() {
    return await pool.getConnection();
  },

  format: mysql.format,
};
