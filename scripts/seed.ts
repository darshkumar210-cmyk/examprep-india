import path from "node:path";
import { getDb, getDbPath } from "../src/lib/db";
import { seedDatabase } from "../src/lib/seed";

// The seed always builds the project database in data/, never the temporary
// runtime copy used by serverless hosting.
if (!process.env.DATABASE_PATH) {
  process.env.DATABASE_PATH = path.join(process.cwd(), "data", "examprep.db");
}

const force = process.argv.includes("--force");
const db = getDb();
const result = seedDatabase(db, force);

try {
  db.exec("PRAGMA wal_checkpoint(TRUNCATE);");
} catch {
  // Checkpoint is best effort. A clean close also merges the WAL file.
}
db.close();

if (result.seeded) {
  console.log(`Database: ${getDbPath()}`);
  console.log(result.counts);
} else {
  console.log(`Database already seeded at ${getDbPath()}. Use "npm run seed:reset" to rebuild it.`);
}
