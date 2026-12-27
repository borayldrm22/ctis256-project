import { pool, beginProgramUpdate } from "../dbpool.js";
import { getStudents } from "./studentModel.js";
import { getCompanies } from "./companyModel.js";
import { requireEditable } from "./programModel.js";
import { generateRecommendations, getMatchProblem } from "./matchingRules.js";
export async function getMatches(database = pool) {
  const [matchRows] =
    await database.query(`SELECT interviewMatches.*, students.givenName, students.familyName,
    students.studentNumber, students.evaluationScore, departments.departmentName, companies.companyName
    FROM interviewMatches JOIN students ON interviewMatches.studentId = students.studentId
    JOIN departments ON students.departmentId = departments.departmentId
    JOIN companies ON interviewMatches.companyId = companies.companyId ORDER BY companies.companyName, students.familyName`);
  return matchRows;
}
export async function runMatching() {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    const studentRows = await getStudents(connection);
    const companyRows = await getCompanies(connection);
    const suggestedMatches = generateRecommendations(studentRows, companyRows);
    await connection.query("DELETE FROM interviewMatches");
    for (const suggestedMatch of suggestedMatches) {
      await connection.query(
        "INSERT INTO interviewMatches (studentId, companyId) VALUES (?, ?)",
        [suggestedMatch.studentId, suggestedMatch.companyId],
      );
    }
    await connection.commit();
    return suggestedMatches.length;
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function addManualMatch(studentId, companyId) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    const studentRows = await getStudents(connection);
    const companyRows = await getCompanies(connection);
    const studentRecord = studentRows.find(
      (studentRecord) => studentRecord.studentId === studentId,
    );
    const companyRecord = companyRows.find(
      (companyRecord) => companyRecord.companyId === companyId,
    );
    if (!studentRecord || !companyRecord)
      throw new Error("Choose an existing student and company.");
    const matchProblem = getMatchProblem(studentRecord, companyRecord);
    if (matchProblem) throw new Error(matchProblem);
    const [existingMatches] = await connection.query(
      "SELECT * FROM interviewMatches WHERE companyId = ?",
      [companyId],
    );
    if (
      existingMatches.some((matchRecord) => matchRecord.studentId === studentId)
    )
      throw new Error("This student is already assigned to this company.");
    if (existingMatches.length >= companyRecord.interviewQuota)
      throw new Error("The company quota is full. Remove a match first.");
    await connection.query(
      "INSERT INTO interviewMatches (studentId, companyId, matchSource) VALUES (?, ?, 'manual')",
      [studentId, companyId],
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function finalizeMatching() {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    const studentRows = await getStudents(connection);
    const companyRows = await getCompanies(connection);
    const matchRows = await getMatches(connection);
    for (const companyRecord of companyRows) {
      const assignedMatches = matchRows.filter(
        (matchRecord) => matchRecord.companyId === companyRecord.companyId,
      );
      if (assignedMatches.length > companyRecord.interviewQuota)
        throw new Error("A company quota has been exceeded.");
      for (const matchRecord of assignedMatches) {
        const studentRecord = studentRows.find(
          (studentRecord) => studentRecord.studentId === matchRecord.studentId,
        );
        const matchProblem = getMatchProblem(studentRecord, companyRecord);
        if (matchProblem) throw new Error(matchProblem);
      }
    }
    await connection.query(
      "UPDATE programSettings SET matchingFinalized = TRUE WHERE settingsId = 1",
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
