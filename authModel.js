import { pool, beginProgramUpdate } from "../dbpool.js";
import { requireEditable } from "./programModel.js";
export async function getUserByEmail(email, database = pool) {
  const [userRows] = await database.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
  );
  return userRows[0];
}
export async function createUser(
  database,
  email,
  passwordHash,
  displayName,
  userRole,
) {
  const [insertResult] = await database.query(
    "INSERT INTO users (email, passwordHash, displayName, userRole) VALUES (?, ?, ?, ?)",
    [email, passwordHash, displayName, userRole],
  );
  return insertResult.insertId;
}

export async function registerStudentAccount(registrationForm, passwordHash) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings, true);
    const userId = await createUser(
      connection,
      registrationForm.email,
      passwordHash,
      registrationForm.givenName + " " + registrationForm.familyName,
      "student",
    );
    await connection.query(
      "INSERT INTO students (userId, studentNumber, givenName, familyName, departmentId) VALUES (?, ?, ?, ?, ?)",
      [
        userId,
        registrationForm.studentNumber,
        registrationForm.givenName,
        registrationForm.familyName,
        registrationForm.departmentId,
      ],
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function registerCompanyAccount(registrationForm, passwordHash) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    const userId = await createUser(
      connection,
      registrationForm.email,
      passwordHash,
      registrationForm.representativeName,
      "company",
    );
    await connection.query(
      "INSERT INTO companies (userId, companyName, representativeName) VALUES (?, ?, ?)",
      [
        userId,
        registrationForm.companyName,
        registrationForm.representativeName,
      ],
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
