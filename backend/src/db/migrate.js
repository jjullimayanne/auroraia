const fs = require("fs");
const path = require("path");
const { getDb } = require("./connection");

const migrationsDir = path.join(__dirname, "migrations");

function migrate() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT DEFAULT (datetime('now'))
    )
  `);

  const applied = new Set(
    db.prepare("SELECT name FROM migrations").all().map((row) => row.name)
  );

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    if (applied.has(file)) continue;

    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");

    db.exec(sql);
    db.prepare("INSERT INTO migrations (name) VALUES (?)").run(file);

    console.log(`Migration aplicada: ${file}`);
  }
}

if (require.main === module) {
  migrate();
  console.log("Migrations concluídas.");
}

module.exports = { migrate };
