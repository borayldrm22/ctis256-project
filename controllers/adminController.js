import {
  getSummary,
  addCompanyCounts,
  getDepartmentStatistics,
  getSectorStatistics,
} from "../models/reportModel.js";
import {
  saveCatalogRecord,
  deleteCatalogRecord,
  deleteCompanyAccount,
  saveEvaluationScore,
  deleteMatch,
  reopenProgramMatching,
  updateApplicationDeadline,
} from "../models/adminModel.js";
import {
  getDepartments,
  getSectors,
  getProgramSettings,
} from "../models/programModel.js";
import { getStudents } from "../models/studentModel.js";
import { getCompanies } from "../models/companyModel.js";
import {
  getMatches,
  runMatching,
  addManualMatch,
  finalizeMatching,
} from "../models/matchingModel.js";
import { getFormErrors } from "../middleware/validation.js";
import { setNotice } from "../middleware/access.js";
import { friendlyError } from "./formHelpers.js";

export async function showDashboard(req, res) {
  if (req.session.user.userRole === "student")
    return res.redirect("/student/profile");
  if (req.session.user.userRole === "company")
    return res.redirect("/company/profile");
  const studentRows = await getStudents();
  const companyRows = await getCompanies();
  const matchRows = await getMatches();
  const summary = getSummary(studentRows, companyRows, matchRows);
  addCompanyCounts(companyRows, matchRows);
  const deadlineForm = req.session.deadlineForm || "";
  delete req.session.deadlineForm;
  res.render("admin-dashboard", {
    title: "Career Center overview",
    deadlineForm,
    summary,
    studentRows,
    companyRows,
    matchRows,
    programSettings: await getProgramSettings(),
  });
}
export async function showCatalog(req, res) {
  const catalogType = req.path.includes("departments")
    ? "departments"
    : "sectors";
  const catalogRows =
    catalogType === "departments" ? await getDepartments() : await getSectors();
  const recordKey = catalogType === "departments" ? "departmentId" : "sectorId";
  const nameKey =
    catalogType === "departments" ? "departmentName" : "sectorName";
  res.render("catalog", {
    title:
      catalogType === "departments"
        ? "Academic departments"
        : "Industry sectors",
    catalogType,
    catalogRows,
    recordKey,
    nameKey,
    form: {},
    errorList: {},
    programSettings: await getProgramSettings(),
  });
}
export async function saveCatalog(req, res) {
  const catalogType = req.path.includes("departments")
    ? "departments"
    : "sectors";
  const recordKey = catalogType === "departments" ? "departmentId" : "sectorId";
  const nameKey =
    catalogType === "departments" ? "departmentName" : "sectorName";
  const errorList = getFormErrors(req);
  if (!Object.keys(errorList).length) {
    try {
      await saveCatalogRecord(
        catalogType,
        req.params.recordId,
        req.body.catalogName,
      );
      setNotice(req, "Saved successfully.");
      return res.redirect("/admin/" + catalogType);
    } catch (catalogError) {
      errorList.general = { msg: friendlyError(catalogError) };
    }
  }
  res.status(422).render("catalog", {
    title:
      catalogType === "departments"
        ? "Academic departments"
        : "Industry sectors",
    catalogType,
    recordKey,
    nameKey,
    catalogRows:
      catalogType === "departments"
        ? await getDepartments()
        : await getSectors(),
    form: req.body,
    editingId: Number(req.params.recordId || 0),
    errorList,
    programSettings: await getProgramSettings(),
  });
}
export async function deleteCatalog(req, res) {
  const catalogType = req.path.includes("departments")
    ? "departments"
    : "sectors";
  try {
    await deleteCatalogRecord(catalogType, req.params.recordId);
    setNotice(req, "Deleted. Run matching again to refresh suggestions.");
  } catch (catalogError) {
    setNotice(req, friendlyError(catalogError), "error");
  }
  res.redirect("/admin/" + catalogType);
}
export async function showCompanies(req, res) {
  res.render("companies", {
    title: "Participating companies",
    companyRows: await getCompanies(),
    programSettings: await getProgramSettings(),
  });
}
export async function deleteCompany(req, res) {
  try {
    await deleteCompanyAccount(req.params.companyId);
    setNotice(req, "Company and its representative account deleted.");
  } catch (companyError) {
    setNotice(req, friendlyError(companyError), "error");
  }
  res.redirect("/admin/companies");
}
export async function showStudents(req, res) {
  res.render("students", {
    title: "Student applications",
    studentRows: await getStudents(),
    programSettings: await getProgramSettings(),
  });
}
export async function showEvaluation(req, res) {
  const studentRecord = (await getStudents()).find(
    (studentRecord) => studentRecord.studentId === Number(req.params.studentId),
  );
  if (!studentRecord)
    return res.status(404).render("message", {
      title: "Student not found",
      message: "This student does not exist.",
    });
  res.render("evaluation", {
    title: "Review application",
    studentRecord,
    sectors: await getSectors(),
    form: { evaluationScore: studentRecord.evaluationScore },
    errorList: {},
    programSettings: await getProgramSettings(),
  });
}
export async function saveEvaluation(req, res) {
  const errorList = getFormErrors(req);
  if (!Object.keys(errorList).length) {
    try {
      await saveEvaluationScore(req.params.studentId, req.body.evaluationScore);
      setNotice(
        req,
        "Evaluation saved. Run matching again to update suggestions.",
      );
      return res.redirect("/admin/students");
    } catch (evaluationError) {
      errorList.general = { msg: friendlyError(evaluationError) };
    }
  }
  const studentRecord = (await getStudents()).find(
    (studentRecord) => studentRecord.studentId === Number(req.params.studentId),
  );
  if (!studentRecord)
    return res.status(404).render("message", {
      title: "Student not found",
      message: "This student does not exist.",
    });
  res.status(422).render("evaluation", {
    title: "Review application",
    studentRecord,
    sectors: await getSectors(),
    form: req.body,
    errorList,
    programSettings: await getProgramSettings(),
  });
}
export async function showMatching(req, res) {
  const form = req.session.matchForm || {};
  delete req.session.matchForm;
  const studentRows = await getStudents();
  const companyRows = await getCompanies();
  const matchRows = await getMatches();
  addCompanyCounts(companyRows, matchRows);
  res.render("matching", {
    title: "Interview matching",
    studentRows,
    companyRows,
    matchRows,
    programSettings: await getProgramSettings(),
    form,
  });
}
export async function generateMatches(req, res) {
  try {
    const generatedCount = await runMatching();
    setNotice(
      req,
      generatedCount +
        " interview recommendations generated. Review them before final approval.",
    );
  } catch (matchingError) {
    setNotice(req, friendlyError(matchingError), "error");
  }
  res.redirect("/admin/matching");
}
export async function createManualMatch(req, res) {
  try {
    const errorList = getFormErrors(req);
    if (Object.keys(errorList).length)
      throw new Error("Choose an existing student and company.");
    await addManualMatch(
      Number(req.body.studentId),
      Number(req.body.companyId),
    );
    setNotice(req, "Manual match added.");
  } catch (matchingError) {
    req.session.matchForm = {
      studentId: req.body.studentId,
      companyId: req.body.companyId,
    };
    setNotice(req, friendlyError(matchingError), "error");
  }
  res.redirect("/admin/matching");
}
export async function removeMatch(req, res) {
  try {
    await deleteMatch(req.params.matchId);
    setNotice(
      req,
      "Match removed. You can now select a replacement student or company.",
    );
  } catch (matchingError) {
    setNotice(req, friendlyError(matchingError), "error");
  }
  res.redirect("/admin/matching");
}
export async function confirmMatches(req, res) {
  try {
    await finalizeMatching();
    setNotice(
      req,
      "Results finalized and published to students and companies.",
    );
  } catch (matchingError) {
    setNotice(req, friendlyError(matchingError), "error");
  }
  res.redirect("/admin/matching");
}
export async function reopenMatching(req, res) {
  await reopenProgramMatching();
  setNotice(
    req,
    "Matching reopened. Results and company CV access are hidden until the next final approval.",
  );
  res.redirect("/admin/matching");
}
export async function saveDeadline(req, res) {
  const deadlineText = req.body.applicationDeadline;
  const parsedDeadline =
    typeof deadlineText === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(deadlineText)
      ? new Date(deadlineText + ":00+03:00")
      : new Date(NaN);
  try {
    if (Number.isNaN(parsedDeadline.getTime()))
      throw new Error("Enter a valid application deadline.");
    const checkedLocalDate = new Date(
      parsedDeadline.getTime() + 3 * 60 * 60 * 1000,
    );
    if (checkedLocalDate.toISOString().slice(0, 16) !== deadlineText)
      throw new Error("Enter an existing calendar date.");
    await updateApplicationDeadline(
      parsedDeadline.toISOString().slice(0, 19).replace("T", " "),
    );
    setNotice(req, "Application deadline updated (Türkiye time).");
  } catch (deadlineError) {
    req.session.deadlineForm =
      typeof deadlineText === "string" ? deadlineText : "";
    setNotice(req, friendlyError(deadlineError), "error");
  }
  res.redirect("/admin");
}
export async function showReports(req, res) {
  const studentRows = await getStudents();
  const companyRows = await getCompanies();
  const matchRows = await getMatches();
  const departments = await getDepartments();
  const sectors = await getSectors();
  addCompanyCounts(companyRows, matchRows);
  res.render("reports", {
    title: "Program reports",
    studentRows,
    companyRows,
    matchRows,
    summary: getSummary(studentRows, companyRows, matchRows),
    departmentStatistics: getDepartmentStatistics(
      departments,
      studentRows,
      matchRows,
    ),
    sectorStatistics: getSectorStatistics(
      sectors,
      studentRows,
      companyRows,
      matchRows,
    ),
    programSettings: await getProgramSettings(),
  });
}
