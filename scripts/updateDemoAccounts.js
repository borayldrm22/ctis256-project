import bcrypt from "bcrypt";
import { access, mkdir, copyFile, rename } from "node:fs/promises";
import { constants } from "node:fs";
import { pool, beginProgramUpdate } from "../dbpool.js";
import { sampleStudents, sampleCompanies } from "../demo/demoData.js";

// Only rename the known demo identities; keep profiles, scores and matches.
let databaseUpdated = false;
try {
  await mkdir("uploads/cvs", { recursive: true });
  await access("uploads/cvs", constants.W_OK);
  for (const studentDemo of sampleStudents) {
    await access(
      "demo/cvs/" + studentDemo.studentNumber + ".pdf",
      constants.R_OK,
    );
  }
  const passwordHash = await bcrypt.hash("12345", 10);
  const { connection } = await beginProgramUpdate();
  const cvUpdates = [];
  try {
    const [studentRows] =
      await connection.query(`SELECT students.*, users.userRole
      FROM students JOIN users ON students.userId = users.userId`);
    const [companyRows] =
      await connection.query(`SELECT companies.*, users.userRole
      FROM companies JOIN users ON companies.userId = users.userId`);
    if (studentRows.length !== 12 || companyRows.length !== 4) {
      throw new Error(
        "Expected 12 demo students and 4 demo companies. Additional or missing records found; no accounts were changed.",
      );
    }
    const [adminRows] = await connection.query(
      "SELECT * FROM users WHERE email IN (?, ?)",
      ["admin@bilkent.edu.tr", "career@bilkent.edu.tr"],
    );
    if (adminRows.length !== 1 || adminRows[0].userRole !== "admin") {
      throw new Error(
        "The demo administrator could not be identified uniquely. No accounts were changed.",
      );
    }

    // Validate the entire set before updating any database records.
    for (const studentDemo of sampleStudents) {
      const studentRecord = studentRows.find(
        (studentRecord) =>
          studentRecord.studentNumber === studentDemo.studentNumber,
      );
      if (!studentRecord || studentRecord.userRole !== "student")
        throw new Error("Missing demo student: " + studentDemo.studentNumber);
      const currentName =
        studentRecord.givenName + " " + studentRecord.familyName;
      const newName = studentDemo.givenName + " " + studentDemo.familyName;
      if (currentName !== studentDemo.previousName && currentName !== newName) {
        throw new Error(
          "Unexpected student name: " +
            currentName +
            ". No accounts were changed.",
        );
      }
      const cvFilename = "demo-" + studentDemo.studentNumber + ".pdf";
      if (studentRecord.cvFilename && studentRecord.cvFilename !== cvFilename) {
        throw new Error(
          "Personal CV detected for " +
            currentName +
            ". It will not be overwritten; no accounts were changed.",
        );
      }
      const [emailRows] = await connection.query(
        "SELECT userId FROM users WHERE email = ? AND userId <> ?",
        [studentDemo.email, studentRecord.userId],
      );
      if (emailRows.length)
        throw new Error(
          "Email belongs to another account: " + studentDemo.email,
        );
    }
    for (const companyDemo of sampleCompanies) {
      const companyRecord = companyRows.find(
        (companyRecord) =>
          companyRecord.companyName === companyDemo.previousName ||
          companyRecord.companyName === companyDemo.companyName,
      );
      if (!companyRecord || companyRecord.userRole !== "company")
        throw new Error("Missing demo company: " + companyDemo.companyName);
      if (
        companyRecord.representativeName !==
          companyDemo.previousRepresentative &&
        companyRecord.representativeName !== companyDemo.representativeName
      ) {
        throw new Error(
          "Unexpected representative: " +
            companyRecord.representativeName +
            ". No accounts were changed.",
        );
      }
      const [emailRows] = await connection.query(
        "SELECT userId FROM users WHERE email = ? AND userId <> ?",
        [companyDemo.email, companyRecord.userId],
      );
      if (emailRows.length)
        throw new Error(
          "Email belongs to another account: " + companyDemo.email,
        );
    }

    for (const studentDemo of sampleStudents) {
      const studentRecord = studentRows.find(
        (studentRecord) =>
          studentRecord.studentNumber === studentDemo.studentNumber,
      );
      const fullName = studentDemo.givenName + " " + studentDemo.familyName;
      await connection.query(
        "UPDATE students SET givenName = ?, familyName = ? WHERE studentId = ?",
        [
          studentDemo.givenName,
          studentDemo.familyName,
          studentRecord.studentId,
        ],
      );
      await connection.query(
        "UPDATE users SET email = ?, displayName = ?, passwordHash = ? WHERE userId = ?",
        [studentDemo.email, fullName, passwordHash, studentRecord.userId],
      );
      if (studentRecord.cvFilename)
        cvUpdates.push({
          studentNumber: studentDemo.studentNumber,
          cvFilename: studentRecord.cvFilename,
        });
    }
    for (const companyDemo of sampleCompanies) {
      const companyRecord = companyRows.find(
        (companyRecord) =>
          companyRecord.companyName === companyDemo.previousName ||
          companyRecord.companyName === companyDemo.companyName,
      );
      await connection.query(
        "UPDATE companies SET companyName = ?, representativeName = ? WHERE companyId = ?",
        [
          companyDemo.companyName,
          companyDemo.representativeName,
          companyRecord.companyId,
        ],
      );
      await connection.query(
        "UPDATE users SET email = ?, displayName = ?, passwordHash = ? WHERE userId = ?",
        [
          companyDemo.email,
          companyDemo.representativeName,
          passwordHash,
          companyRecord.userId,
        ],
      );
    }
    await connection.query(
      "UPDATE users SET email = ?, passwordHash = ? WHERE userId = ?",
      ["admin@bilkent.edu.tr", passwordHash, adminRows[0].userId],
    );
    await connection.commit();
    databaseUpdated = true;
  } catch (updateError) {
    await connection.rollback();
    throw updateError;
  } finally {
    connection.release();
  }

  for (const cvUpdate of cvUpdates) {
    const destination = "uploads/cvs/" + cvUpdate.cvFilename;
    await copyFile(
      "demo/cvs/" + cvUpdate.studentNumber + ".pdf",
      destination + ".new",
    );
    await rename(destination + ".new", destination);
  }
  console.log(
    "Updated 12 students, 4 companies, representatives, email addresses and demo CVs.",
  );
  console.log(
    "Admin: admin@bilkent.edu.tr | Student example: nese@bilkent.edu.tr | Company example: babacantech@company.com",
  );
  console.log("All demo passwords remain 12345. Sign out and sign in again.");
} catch (updateError) {
  if (databaseUpdated)
    console.error(
      "Accounts updated, but a CV copy failed. Run this command again to complete the PDFs:",
      updateError.message,
    );
  else
    console.error(
      "Demo update stopped without changing database records:",
      updateError.message,
    );
  process.exitCode = 1;
} finally {
  await pool.end();
}
