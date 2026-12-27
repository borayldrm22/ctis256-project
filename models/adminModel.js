import { beginProgramUpdate } from "../dbpool.js";
import { requireEditable } from "./programModel.js";
export async function saveCatalogRecord(catalogType, recordId, catalogName) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    let saveResult;
    if (catalogType === "departments") {
      if (recordId) {
        [saveResult] = await connection.query(
          "UPDATE departments SET departmentName = ? WHERE departmentId = ?",
          [catalogName, recordId],
        );
      } else {
        [saveResult] = await connection.query(
          "INSERT INTO departments (departmentName) VALUES (?)",
          [catalogName],
        );
      }
    } else if (catalogType === "sectors") {
      if (recordId) {
        [saveResult] = await connection.query(
          "UPDATE sectors SET sectorName = ? WHERE sectorId = ?",
          [catalogName, recordId],
        );
      } else {
        [saveResult] = await connection.query(
          "INSERT INTO sectors (sectorName) VALUES (?)",
          [catalogName],
        );
      }
    } else {
      throw new Error("Unknown catalog.");
    }
    if (!saveResult.affectedRows)
      throw new Error("This record no longer exists.");
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function deleteCatalogRecord(catalogType, recordId) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    let deleteResult;
    if (catalogType === "departments") {
      [deleteResult] = await connection.query(
        "DELETE FROM departments WHERE departmentId = ?",
        [recordId],
      );
    } else if (catalogType === "sectors") {
      [deleteResult] = await connection.query(
        "DELETE FROM sectors WHERE sectorId = ?",
        [recordId],
      );
    } else {
      throw new Error("Unknown catalog.");
    }
    if (!deleteResult.affectedRows)
      throw new Error("This record no longer exists.");
    await connection.query("DELETE FROM interviewMatches");
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function deleteCompanyAccount(companyId) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    const [companyRows] = await connection.query(
      "SELECT userId FROM companies WHERE companyId = ?",
      [companyId],
    );
    if (!companyRows.length) throw new Error("This company no longer exists.");
    await connection.query("DELETE FROM users WHERE userId = ?", [
      companyRows[0].userId,
    ]);
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function saveEvaluationScore(studentId, evaluationScore) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    const [studentRows] = await connection.query(
      "SELECT * FROM students WHERE studentId = ?",
      [studentId],
    );
    if (!studentRows[0]?.applicationSubmitted)
      throw new Error("Only submitted applications can be evaluated.");
    await connection.query(
      "UPDATE students SET evaluationScore = ? WHERE studentId = ?",
      [evaluationScore, studentId],
    );
    await connection.query("DELETE FROM interviewMatches WHERE studentId = ?", [
      studentId,
    ]);
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function deleteMatch(matchId) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    const [deleteResult] = await connection.query(
      "DELETE FROM interviewMatches WHERE matchId = ?",
      [matchId],
    );
    if (!deleteResult.affectedRows)
      throw new Error("This match no longer exists.");
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function reopenProgramMatching() {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    await connection.query(
      "UPDATE programSettings SET matchingFinalized = FALSE WHERE settingsId = 1",
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
export async function updateApplicationDeadline(deadlineValue) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    await connection.query(
      "UPDATE programSettings SET applicationDeadline = ? WHERE settingsId = 1",
      [deadlineValue],
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
