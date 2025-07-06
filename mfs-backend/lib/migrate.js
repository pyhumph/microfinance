import fs from "fs";
import path from "path";
import { promisify } from "util";
import db from "./db.js";

const readdir = promisify(fs.readdir);
const readFile = promisify(fs.readFile);

class Migrator {
  constructor() {
    this.migrationsTable = "schema_migrations";
    this.migrationsDir = path.join(process.cwd(), "migrations");
  }

  async ensureMigrationsTable() {
    await db.query(`
      CREATE TABLE IF NOT EXISTS ${this.migrationsTable} (
        version VARCHAR(255) PRIMARY KEY,
        run_on TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async getCompletedMigrations() {
    await this.ensureMigrationsTable();
    const [rows] = await db.query(
      `SELECT version FROM ${this.migrationsTable} ORDER BY version`,
    );
    return rows.map((row) => row.version);
  }

  async getPendingMigrations() {
    const completed = await this.getCompletedMigrations();
    const files = await readdir(this.migrationsDir);

    return files
      .filter((file) => file.endsWith(".sql"))
      .map((file) => file.split("_")[0])
      .filter((version) => !completed.includes(version))
      .sort();
  }

  async runMigration(version) {
    const filename = (await readdir(this.migrationsDir)).find((f) =>
      f.startsWith(version),
    );
    if (!filename)
      throw new Error(`Migration file not found for version ${version}`);

    const filepath = path.join(this.migrationsDir, filename);
    const sql = await readFile(filepath, "utf8");

    await db.query("START TRANSACTION");
    try {
      await db.query(sql);
      await db.query(
        `INSERT INTO ${this.migrationsTable} (version) VALUES (?)`,
        [version],
      );
      await db.query("COMMIT");
      console.log(`Migration ${version} completed successfully`);
    } catch (error) {
      await db.query("ROLLBACK");
      console.error(`Migration ${version} failed:`, error);
      throw error;
    }
  }

  async migrate() {
    const pending = await this.getPendingMigrations();
    if (pending.length === 0) {
      console.log("No pending migrations");
      return;
    }

    console.log(`Running ${pending.length} migration(s)`);
    for (const version of pending) {
      await this.runMigration(version);
    }
  }
}

export default new Migrator();
