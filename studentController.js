import path from "node:path";
import { readFile, unlink } from "node:fs/promises";
import {
  getStudents,
  getStudentByUser,
  updateStudentAccount,
  replaceStudentCv,
  submitStudentApplication,
} from "../models/studentModel.js";
import {
  getDepartments,
  getSectors,
  getProgramSettings,
} from "../models/programModel.js";
import { getCompanies } from "../models/companyModel.js";
import { getMatches } from "../models/matchingModel.js";
import { getFormErrors } from "../middleware/validation.js";
import { setNotice } from "../middleware/access.js";
import { checkPreferenceForm, friendlyError } from "./formHelpers.js";

export async function showStudentProfile(req, res) {
  const studentRecord = await getStudentByUser(req.session.user.userId);
  res.render("student-profile", {
    title: "Your application",
    form: studentRecord,
    errorList: {},
    studentRecord,
    departments: await getDepartments(),
    sectors: await getSectors(),
    programSettings: await getProgramSettings(),
  });
}
export async function updateStudentProfile(req, res) {
  const departments = await getDepartments();
  const sectors = await getSectors();
  const errorList = getFormErrors(req);
  checkPreferenceForm(req.body, errorList, sectors, departments, true);
  if (
    !departments.some(
      (departmentRecord) =>
        departmentRecord.departmentId === Number(req.body.departmentId),
    )
  )
    errorList.departmentId = { msg: "Choose an existing department." };
  if (!Object.keys(errorList).length) {
    try {
      await updateStudentAccount(req.session.user.userId, req.body);
      req.session.user.displayName =
        req.body.givenName + " " + req.body.familyName;
      setNotice(
        req,
        "Profile saved. Submit your application when the profile and CV are ready. Editing clears the previous evaluation and suggestions.",
      );
      return res.redirect("/student/profile");
    } catch (profileError) {
      errorList.general = { msg: friendlyError(profileError) };
    }
  }
  res.status(422).render("student-profile", {
    title: "Your application",
    form: req.body,
    errorList,
    studentRecord: await getStudentByUser(req.session.user.userId),
    departments,
    sectors,
    programSettings: await getProgramSettings(),
  });
}
export async function uploadCv(req, res) {
  let previousFilename;
  try {
    if (!req.file) throw new Error("Select a PDF CV to upload.");
    const uploadedBytes = await readFile(req.file.path);
    if (!uploadedBytes.subarray(0, 5).equals(Buffer.from("%PDF-")))
      throw new Error("The selected file is not a PDF document.");
    previousFilename = await replaceStudentCv(
      req.session.user.userId,
      req.file.filename,
    );
  } catch (uploadError) {
    if (req.file) await unlink(req.file.path).catch(() => {});
    setNotice(req, friendlyError(uploadError), "error");
    return res.redirect("/student/profile");
  }
  if (previousFilename)
    await unlink(path.resolve("uploads/cvs", previousFilename)).catch(() => {});
  setNotice(
    req,
    "CV uploaded. Submit your application to make it available for evaluation.",
  );
  res.redirect("/student/profile");
}
export async function submitApplication(req, res) {
  try {
    await submitStudentApplication(req.session.user.userId);
    setNotice(
      req,
      "Application submitted. The Career Center can now review and evaluate it.",
    );
  } catch (submissionError) {
    setNotice(req, friendlyError(submissionError), "error");
  }
  res.redirect("/student/profile");
}
export async function showStudentResults(req, res) {
  const programSettings = await getProgramSettings();
  const studentRecord = await getStudentByUser(req.session.user.userId);
  const matchRows = programSettings.matchingFinalized
    ? (await getMatches()).filter(
        (matchRecord) => matchRecord.studentId === studentRecord.studentId,
      )
    : [];
  res.render("student-results", {
    title: "Your interviews",
    matchRows,
    programSettings,
  });
}
export async function downloadCv(req, res) {
  const studentRows = await getStudents();
  const studentRecord = studentRows.find(
    (studentRecord) => studentRecord.studentId === Number(req.params.studentId),
  );
  if (!studentRecord?.cvFilename)
    return res.status(404).render("message", {
      title: "CV unavailable",
      message: "No CV was found for this student.",
    });
  const signedInUser = req.session.user;
  let downloadAllowed =
    signedInUser.userRole === "admin" ||
    (signedInUser.userRole === "student" &&
      studentRecord.userId === signedInUser.userId);
  if (signedInUser.userRole === "company") {
    const programSettings = await getProgramSettings();
    if (programSettings.matchingFinalized) {
      const companyRecord = (await getCompanies()).find(
        (companyRecord) => companyRecord.userId === signedInUser.userId,
      );
      downloadAllowed = (await getMatches()).some(
        (matchRecord) =>
          matchRecord.studentId === studentRecord.studentId &&
          matchRecord.companyId === companyRecord?.companyId,
      );
    }
  }
  if (!downloadAllowed)
    return res.status(403).render("message", {
      title: "Access denied",
      message: "You can only download CVs you are authorized to view.",
    });
  res.download(
    path.resolve("uploads/cvs", studentRecord.cvFilename),
    studentRecord.studentNumber + "-CV.pdf",
  );
}
