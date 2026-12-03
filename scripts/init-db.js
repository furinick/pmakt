/**
 * Rebuilds the SQLite database from scratch.
 *
 * Deletes db/pmakt.db if it exists, then runs db/schema.sql (tables) and
 * db/seed.sql (sample data) on a fresh connection with foreign keys enabled.
 * Run with `npm run db:init`. Exits with code 1 if any step fails.
 */

const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3");

const DB_DIR = path.join(__dirname, "..", "db");
const DB_PATH = path.join(DB_DIR, "pmakt.db");

// Delete the old database
fs.rmSync(DB_PATH, { force: true });

// Reading the 2 db files
const schema = fs.readFileSync(path.join(DB_DIR, "schema.sql"), "utf8");
const seed = fs.readFileSync(path.join(DB_DIR, "seed.sql"), "utf8");

// Actually starting the db now
/**
 * Promise wrapper around db.exec, which runs a string of one or more
 * SQL statements (unlike run/all/get, which run exactly one).
 *
 * @param {import('sqlite3').Database} db - An open connection.
 * @param {string} sql - One or more SQL statements.
 * @returns {Promise<void>} Resolves when every statement has run.
 * @throws Rejects with the sqlite3 error if any statement fails.
 */
function exec(db, sql) {
  return new Promise((resolve, reject) => {
    db.exec(sql, (err) => (err ? reject(err) : resolve()));
  });
}

/**
 * Opens a connection, applies the schema and seed in order, and closes it.
 *
 * @returns {Promise<void>}
 */
async function main() {
  const db = new sqlite3.Database(DB_PATH);
  try {
    await exec(db, "PRAGMA foreign_keys = ON;");
    await exec(db, schema);
    await exec(db, seed);
  } finally {
    db.close(); // gotta be tidy
  }
  console.log("Database ready:", DB_PATH);
}

main().catch((err) => {
  console.error("db:init failed:", err.message);
  process.exit(1);
});
