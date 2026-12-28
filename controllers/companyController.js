import bcrypt from "bcrypt";
import { getCompanies, updateCompanyAccount } from "../models/companyModel.js";
import {
  getDepartments,
  getSectors,
  getProgramSettings,
} from "../models/programModel.js";
import { getMatches } from "../models/matchingModel.js";
import { getStudents } from "../models/studentModel.js";
import { getFormErrors } from "../middleware/validation.js";
import { setNotice } from "../middleware/access.js";
import { checkPreferenceForm, friendlyError } from "./formHelpers.js";

export async function showCompanyForm(req, res) {
  const adminMode = req.session.user.userRole === "admin";
  const companyRows = await getCompanies();
  const companyRecord = adminMode
    ? companyRows.find(
        (companyRecord) =>
          companyRecord.companyId === Number(req.params.companyId),
      )
    : companyRows.find(
        (companyRecord) => companyRecord.userId === req.session.user.userId,
      );
  if ((!adminMode || req.params.companyId) && !companyRecord)
    return res.status(404).render("message", {
      title: "Company not found",
      message: "This company does not exist.",
    });
  res.render("company-form", {
    title: companyRecord ? "Company profile" : "Add a company",
    adminMode,
    companyRecord,
    form: companyRecord || {
      sectorIds: [],
      departmentIds: [],
      interviewLanguage: "English",
      interviewQuota: 0,
      minimumCgpa: "",
    },
    errorList: {},
    sectors: await getSectors(),
    departments: await getDepartments(),
    programSettings: await getProgramSettings(),
  });
}
export async function updateCompany(req, res) {
  const adminMode = req.session.user.userRole === "admin";
  const companyRows = await getCompanies();
  const companyRecord = adminMode
    ? companyRows.find(
        (companyRecord) =>
          companyRecord.companyId === Number(req.params.companyId),
      )
    : companyRows.find(
        (companyRecord) => companyRecord.userId === req.session.user.userId,
      );
  if ((!adminMode || req.params.companyId) && !companyRecord)
    return res.status(404).render("message", {
      title: "Company not found",
      message: "This company does not exist.",
    });
  const departments = await getDepartments();
  const sectors = await getSectors();
  const errorList = getFormErrors(req);
  checkPreferenceForm(req.body, errorList, sectors, departments);
  if (!Object.keys(errorList).length) {
    try {
      const passwordHash = companyRecord
        ? null
        : await bcrypt.hash(req.body.password, 10);
      await updateCompanyAccount(companyRecord, req.body, passwordHash);
      if (!adminMode)
        req.session.user.displayName = req.body.representativeName;
      setNotice(
        req,
        "Company saved. Previous suggestions for this company were cleared; run matching again when preferences are ready.",
      );
      return res.redirect(adminMode ? "/admin/companies" : "/company/profile");
    } catch (companyError) {
      errorList.general = { msg: friendlyError(companyError) };
    }
  }
  res.status(422).render("company-form", {
    title: companyRecord ? "Company profile" : "Add a company",
    adminMode,
    companyRecord,
    form: req.body,
    errorList,
    sectors,
    departments,
    programSettings: await getProgramSettings(),
  });
}
export async function showAssignedStudents(req, res) {
  const programSettings = await getProgramSettings();
  const companyRecord = (await getCompanies()).find(
    (companyRecord) => companyRecord.userId === req.session.user.userId,
  );
  if (!companyRecord)
    return res.status(404).render("message", {
      title: "Company unavailable",
      message: "Your company account is no longer available.",
    });
  const companyMatches = programSettings.matchingFinalized
    ? (await getMatches()).filter(
        (matchRecord) => matchRecord.companyId === companyRecord.companyId,
      )
    : [];
  const studentRows = await getStudents();
  const assignedStudents = studentRows.filter((studentRecord) =>
    companyMatches.some(
      (matchRecord) => matchRecord.studentId === studentRecord.studentId,
    ),
  );
  res.render("assigned-students", {
    title: "Assigned students",
    assignedStudents,
    programSettings,
    companyRecord,
  });
}
