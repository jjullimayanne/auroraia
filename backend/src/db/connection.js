const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");
const { dbPath } = require("../config/env");

let db;

function getDb() {
  if (!db) {
    const dir = path.dirname(dbPath);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    db = new Database(dbPath);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
  }

  return db;
}

module.exports = { getDb };
