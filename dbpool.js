import "dotenv/config";
import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER || "yams_user",
  password: process.env.DB_PASSWORD || "yams_local_password",
  database: process.env.DB_NAME || "yams",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  // The course AJAX/MySQL example uses this for the local Docker connection.
  allowPublicKeyRetrieval: true,
});

// All edits lock the same settings row before changing matching data.
// The caller commits or rolls back, then releases the connection.
export async function beginProgramUpdate() {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [settingsRows] = await connection.query(
      "SELECT * FROM programSettings WHERE settingsId = 1 FOR UPDATE",
    );
    if (!settingsRows.length) throw new Error("Run npm run db:init first.");
    return { connection, programSettings: settingsRows[0] };
  } catch (databaseError) {
    await connection.rollback();
    connection.release();
    throw databaseError;
  }
}
