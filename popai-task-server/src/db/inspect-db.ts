import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(__dirname, "harmony_ex_data.db");
const db = new Database(dbPath, { readonly: true });

const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type='table';")
  .all();
for (const table of tables) {
  const tableInfo = table as { name: string };
  console.log(`\n🧩 Table: ${tableInfo.name}`);
  const columns = db.prepare(`PRAGMA table_info(${tableInfo.name});`).all();
  for (const col of columns) {
    const column = col as { name: string; type: string };
    console.log(`  - ${column.name} (${column.type})`);
  }
}
