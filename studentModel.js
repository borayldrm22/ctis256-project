import { pool, beginProgramUpdate } from "../dbpool.js";
import { requireEditable } from "./programModel.js";
export async function getStudents(database = pool) {
  const [studentRows] =
    await database.query(`SELECT students.*, users.email, departments.departmentName
    FROM students JOIN users ON students.userId = users.userId
    JOIN departments ON students.departmentId = departments.departmentId ORDER BY students.familyName, students.studentId`);
  const [sectorRows] = await database.query("SELECT * FROM studentSectors");
  for (const studentRecord of studentRows) {
    studentRecord.sectorIds = [];
    for (const sectorRecord of sectorRows) {
      if (sectorRecord.studentId === studentRecord.studentId)
        studentRecord.sectorIds.push(sectorRecord.sectorId);
    }
  }
  return studentRows;
}
export async function getStudentByUser(userId, database = pool) {
  const [studentRows] = await database.query(
    `SELECT students.*, users.email, departments.departmentName
    FROM students JOIN users ON students.userId = users.userId
    JOIN departments ON students.departmentId = departments.departmentId WHERE students.userId = ?`,
    [userId],
  );
  const studentRecord = studentRows[0];
  if (!studentRecord) throw new Error("Student account not found.");
  const [sectorRows] = await database.query(
    "SELECT sectorId FROM studentSectors WHERE studentId = ?",
    [studentRecord.studentId],
  );
  studentRecord.sectorIds = [];
  for (const sectorRecord of sectorRows)
    studentRecord.sectorIds.push(sectorRecord.sectorId);
  return studentRecord;
}
export async function saveStudentProfile(database, studentId, profileForm) {
  await database.query(
    `UPDATE students SET givenName = ?, familyName = ?, departmentId = ?, cgpa = ?,
    interviewLanguage = ?, applicationSubmitted = FALSE, evaluationScore = NULL WHERE studentId = ?`,
    [
      profileForm.givenName,
      profileForm.familyName,
      profileForm.departmentId,
      profileForm.cgpa,
      profileForm.interviewLanguage,
      studentId,
    ],
  );
  await database.query("DELETE FROM studentSectors WHERE studentId = ?", [
    studentId,
  ]);
  for (const sectorId of profileForm.sectorIds) {
    await database.query("INSERT INTO studentSectors VALUES (?, ?)", [
      studentId,
      sectorId,
    ]);
  }
  await database.query("DELETE FROM interviewMatches WHERE studentId = ?", [
    studentId,
  ]);
}

export async function updateStudentAccount(userId, profileForm) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings, true);
    const studentRecord = await getStudentByUser(userId, connection);
    await saveStudentProfile(connection, studentRecord.studentId, profileForm);
    await connection.query(
      "UPDATE users SET displayName = ? WHERE userId = ?",
      [profileForm.givenName + " " + profileForm.familyName, userId],
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function replaceStudentCv(userId, cvFilename) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings, true);
    const studentRecord = await getStudentByUser(userId, connection);
    await connection.query(
      "UPDATE students SET cvFilename = ?, applicationSubmitted = FALSE, evaluationScore = NULL WHERE studentId = ?",
      [cvFilename, studentRecord.studentId],
    );
    await connection.query("DELETE FROM interviewMatches WHERE studentId = ?", [
      studentRecord.studentId,
    ]);
    await connection.commit();
    return studentRecord.cvFilename;
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function submitStudentApplication(userId) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings, true);
    const studentRecord = await getStudentByUser(userId, connection);
    if (
      !studentRecord.cvFilename ||
      studentRecord.cgpa === null ||
      studentRecord.sectorIds.length < 1 ||
      studentRecord.sectorIds.length > 5
    )
      throw new Error(
        "Complete your CGPA, preferred sectors and PDF CV before submitting.",
      );
    await connection.query(
      "UPDATE students SET applicationSubmitted = TRUE WHERE studentId = ?",
      [studentRecord.studentId],
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
