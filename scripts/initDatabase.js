import { readFile } from "node:fs/promises";
import { pool } from "../dbpool.js";
try {
  const schemaText = await readFile(
    new URL("../schema.sql", import.meta.url),
    "utf8",
  );
  for (const statementText of schemaText.split(";")) {
    if (statementText.trim()) await pool.query(statementText);
  }
  console.log("YAMS schema is ready. Existing records were preserved.");
} catch (databaseError) {
  console.error("Database initialization failed:", databaseError.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
