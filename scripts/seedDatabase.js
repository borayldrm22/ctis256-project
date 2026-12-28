import { sampleStudents, sampleCompanies } from "../demo/demoData.js";
import bcrypt from "bcrypt";
import { mkdir, copyFile } from "node:fs/promises";
import { pool, beginProgramUpdate } from "../dbpool.js";
import { createUser } from "../models/authModel.js";

try {
  const [existingUsers] = await pool.query(
    "SELECT COUNT(*) AS userCount FROM users",
  );
  if (existingUsers[0].userCount > 0) {
    console.log(
      "Seed skipped: the database already contains user accounts. No existing records were changed.",
    );
  } else {
    await mkdir("uploads/cvs", { recursive: true });
    const passwordHash = await bcrypt.hash("12345", 10);
    const departmentNames = [
      "Information Systems and Technologies",
      "Computer Engineering",
      "Industrial Engineering",
      "Business Administration",
      "Economics",
      "Electrical and Electronics Engineering",
    ];
    const sectorNames = [
      "Software",
      "Banking",
      "Defense",
      "Retail",
      "Consulting",
      "Telecommunications",
      "Energy",
    ];
    const { connection } = await beginProgramUpdate();
    try {
      for (
        let departmentIndex = 0;
        departmentIndex < departmentNames.length;
        departmentIndex++
      )
        await connection.query("INSERT INTO departments VALUES (?, ?)", [
          departmentIndex + 1,
          departmentNames[departmentIndex],
        ]);
      for (let sectorIndex = 0; sectorIndex < sectorNames.length; sectorIndex++)
        await connection.query("INSERT INTO sectors VALUES (?, ?)", [
          sectorIndex + 1,
          sectorNames[sectorIndex],
        ]);
      await createUser(
        connection,
        "admin@bilkent.edu.tr",
        passwordHash,
        "Career Center",
        "admin",
      );
      for (
        let studentIndex = 0;
        studentIndex < sampleStudents.length;
        studentIndex++
      ) {
        const studentRecord = sampleStudents[studentIndex];
        const studentNumber = studentRecord.studentNumber;
        const cvFilename = `demo-${studentNumber}.pdf`;
        const userId = await createUser(
          connection,
          studentRecord.email,
          passwordHash,
          studentRecord.givenName + " " + studentRecord.familyName,
          "student",
        );
        const [insertResult] = await connection.query(
          `INSERT INTO students (userId, studentNumber, givenName, familyName, departmentId, cgpa, interviewLanguage, cvFilename, evaluationScore, applicationSubmitted) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            studentNumber,
            studentRecord.givenName,
            studentRecord.familyName,
            studentRecord.departmentId,
            studentRecord.cgpa,
            studentRecord.language,
            cvFilename,
            studentRecord.score,
            studentRecord.submitted !== false,
          ],
        );
        for (const sectorId of studentRecord.sectors)
          await connection.query("INSERT INTO studentSectors VALUES (?, ?)", [
            insertResult.insertId,
            sectorId,
          ]);
        await copyFile(
          "demo/cvs/" + studentNumber + ".pdf",
          "uploads/cvs/" + cvFilename,
        );
      }
      for (const companyRecord of sampleCompanies) {
        const userId = await createUser(
          connection,
          companyRecord.email,
          passwordHash,
          companyRecord.representativeName,
          "company",
        );
        const [insertResult] = await connection.query(
          `INSERT INTO companies (userId, companyName, representativeName, companyDescription, interviewLanguage, interviewQuota, minimumCgpa) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            companyRecord.companyName,
            companyRecord.representativeName,
            companyRecord.description,
            companyRecord.language,
            companyRecord.quota,
            companyRecord.minimum,
          ],
        );
        for (const sectorId of companyRecord.sectors)
          await connection.query("INSERT INTO companySectors VALUES (?, ?)", [
            insertResult.insertId,
            sectorId,
          ]);
        for (const departmentId of companyRecord.departments)
          await connection.query(
            "INSERT INTO companyDepartments VALUES (?, ?)",
            [insertResult.insertId, departmentId],
          );
      }
      await connection.commit();
    } catch (seedError) {
      await connection.rollback();
      throw seedError;
    } finally {
      connection.release();
    }
    console.log(
      "Demo data ready: 12 fictional students, 4 companies, 6 departments, 7 sectors and PDF CVs.",
    );
    console.log(
      "Admin: admin@bilkent.edu.tr | Student: nese@bilkent.edu.tr | Company: babacantech@company.com",
    );
    console.log("All demo accounts use the password 12345");
  }
} catch (seedError) {
  console.error("Seed failed:", seedError.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
