/**
 * Database access layer.
 *
 * Opens the single shared SQLite connection (with foreign keys enabled)
 * and exposes promise-based wrappers around the callback API of sqlite3:
 *   run - INSERT/UPDATE/DELETE, resolves with { lastID, changes }
 *   all - SELECT, resolves with an array of rows
 *   get - SELECT, resolves with one row or undefined
 *
 * The database file is built by `npm run db:init` from db/schema.sql and db/seed.sql.
 */


const sqlite3 = require('sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db', 'pmakt.db');
const db = new sqlite3.Database(DB_PATH);
db.run('PRAGMA foreign_keys = ON'); // per connection, so it must be set here

/**
 * Runs a write statement (INSERT, UPDATE, DELETE, or DDL) and resolves
 * with metadata about what happened.
 *
 * @param {string} sql - SQL with `?` placeholders. Never concatenate user input into it.
 * @param {Array} [params=[]] - Values bound to the `?` placeholders, in order.
 * @returns {Promise<{lastID: number, changes: number}>} `lastID` is the id of the
 *   row just inserted (only meaningful for INSERT). `changes` is how many rows
 *   were affected, so 0 on a DELETE or UPDATE means nothing matched (a 404 case).
 * @throws Rejects with the sqlite3 error, for example on a constraint violation.
 */
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {   // must be `function`, not an arrow, so `this` works
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}


/**
 * Runs a SELECT and resolves with every matching row.
 *
 * @param {string} sql - SELECT statement with `?` placeholders.
 * @param {Array} [params=[]] - Values bound to the `?` placeholders, in order.
 * @returns {Promise<Object[]>} An array of row objects keyed by column name.
 *   Resolves with an empty array (not an error) when nothing matches.
 * @throws Rejects with the sqlite3 error, for example on bad SQL or a missing table.
 */
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}


/**
 * Runs a SELECT and resolves with only the first matching row.
 *
 * @param {string} sql - SELECT statement with `?` placeholders.
 * @param {Array} [params=[]] - Values bound to the `?` placeholders, in order.
 * @returns {Promise<Object|undefined>} One row object keyed by column name, or
 *   `undefined` when nothing matches. That is not an error, so the caller
 *   checks for it (usually to send a 404).
 * @throws Rejects with the sqlite3 error, for example on bad SQL or a missing table.
 */
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

module.exports = { db, run, all, get };
