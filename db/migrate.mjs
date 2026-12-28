import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function loadEnvLocal() {
  const envPath = path.join(rootDir, ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const directUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
if (!directUrl) {
  console.error("Missing DIRECT_URL (or DATABASE_URL) in environment / .env.local");
  process.exit(1);
}

const sql = neon(directUrl);
const schemaSql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");

// Execute each SQL statement separately over Neon HTTP driver
const statements = schemaSql
  .split(";")
  .map((s) => s.trim())
  .filter((s) => s.length > 0);

for (const stmt of statements) {
  await sql.query(stmt);
}

const tables = await sql`
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_name IN ('batches', 'registrations')
  ORDER BY table_name
`;

const batches = await sql`
  SELECT id, name, start_date, seat_total, is_open
  FROM batches
  ORDER BY id
`;

console.log("Migration completed.");
console.log("Tables:", tables.map((t) => t.table_name));
console.log("Batches:", batches);
