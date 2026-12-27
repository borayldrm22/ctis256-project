import { pool, beginProgramUpdate } from "../dbpool.js";
import { requireEditable } from "./programModel.js";
import { createUser } from "./authModel.js";
export async function getCompanies(database = pool) {
  const [companyRows] =
    await database.query(`SELECT companies.*, users.email FROM companies
    JOIN users ON companies.userId = users.userId ORDER BY companies.companyName, companies.companyId`);
  const [sectorRows] = await database.query("SELECT * FROM companySectors");
  const [departmentRows] = await database.query(
    "SELECT * FROM companyDepartments",
  );
  for (const companyRecord of companyRows) {
    companyRecord.sectorIds = [];
    for (const sectorRecord of sectorRows) {
      if (sectorRecord.companyId === companyRecord.companyId)
        companyRecord.sectorIds.push(sectorRecord.sectorId);
    }
    companyRecord.departmentIds = [];
    for (const departmentRecord of departmentRows) {
      if (departmentRecord.companyId === companyRecord.companyId)
        companyRecord.departmentIds.push(departmentRecord.departmentId);
    }
  }
  return companyRows;
}
export async function saveCompanyProfile(database, companyId, profileForm) {
  await database.query(
    `UPDATE companies SET companyName = ?, representativeName = ?, companyDescription = ?,
    interviewLanguage = ?, interviewQuota = ?, minimumCgpa = ? WHERE companyId = ?`,
    [
      profileForm.companyName,
      profileForm.representativeName,
      profileForm.companyDescription,
      profileForm.interviewLanguage,
      profileForm.interviewQuota,
      profileForm.minimumCgpa === "" ? null : profileForm.minimumCgpa,
      companyId,
    ],
  );
  await database.query("DELETE FROM companySectors WHERE companyId = ?", [
    companyId,
  ]);
  await database.query("DELETE FROM companyDepartments WHERE companyId = ?", [
    companyId,
  ]);
  for (const sectorId of profileForm.sectorIds)
    await database.query("INSERT INTO companySectors VALUES (?, ?)", [
      companyId,
      sectorId,
    ]);
  for (const departmentId of profileForm.departmentIds)
    await database.query("INSERT INTO companyDepartments VALUES (?, ?)", [
      companyId,
      departmentId,
    ]);
  // Previous suggestions may no longer fit the edited preferences.
  await database.query("DELETE FROM interviewMatches WHERE companyId = ?", [
    companyId,
  ]);
}

export async function updateCompanyAccount(
  companyRecord,
  profileForm,
  passwordHash,
) {
  const { connection, programSettings } = await beginProgramUpdate();
  try {
    requireEditable(programSettings);
    let companyId = companyRecord?.companyId;
    let userId = companyRecord?.userId;
    if (!companyRecord) {
      userId = await createUser(
        connection,
        profileForm.email,
        passwordHash,
        profileForm.representativeName,
        "company",
      );
      const [insertResult] = await connection.query(
        "INSERT INTO companies (userId, companyName, representativeName) VALUES (?, ?, ?)",
        [userId, profileForm.companyName, profileForm.representativeName],
      );
      companyId = insertResult.insertId;
    }
    await saveCompanyProfile(connection, companyId, profileForm);
    await connection.query(
      "UPDATE users SET displayName = ? WHERE userId = ?",
      [profileForm.representativeName, userId],
    );
    await connection.commit();
  } catch (databaseError) {
    await connection.rollback();
    throw databaseError;
  } finally {
    connection.release();
  }
}
