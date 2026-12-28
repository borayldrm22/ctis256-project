import express from "express";
import { body } from "express-validator";
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  requireLogin,
  requireAdmin,
  requireStudent,
  requireCompany,
  setNotice,
} from "../middleware/access.js";
import {
  loginValidation,
  studentRegistrationValidation,
  companyRegistrationValidation,
  studentProfileValidation,
  companyProfileValidation,
} from "../middleware/validation.js";
import * as authController from "../controllers/authController.js";
import * as studentController from "../controllers/studentController.js";
import * as companyController from "../controllers/companyController.js";
import * as adminController from "../controllers/adminController.js";

const router = express.Router();
for (const parameterName of ["studentId", "companyId", "recordId", "matchId"]) {
  router.param(parameterName, (req, res, next, parameterValue) => {
    if (
      !/^[1-9]\d*$/.test(parameterValue) ||
      !Number.isSafeInteger(Number(parameterValue))
    )
      return res
        .status(404)
        .render("message", {
          title: "Record not found",
          message: "Choose a valid record.",
        });
    next();
  });
}
const cvStorage = multer.diskStorage({
  destination: (req, uploadedFile, saveFile) => saveFile(null, "uploads/cvs"),
  filename: (req, uploadedFile, saveFile) =>
    saveFile(null, randomUUID() + ".pdf"),
});
const cvUpload = multer({
  storage: cvStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, uploadedFile, acceptFile) => {
    if (
      path.extname(uploadedFile.originalname).toLowerCase() !== ".pdf" ||
      uploadedFile.mimetype !== "application/pdf"
    )
      return acceptFile(new Error("Only PDF files are allowed."));
    acceptFile(null, true);
  },
});
function receiveCv(req, res, next) {
  cvUpload.single("cvDocument")(req, res, (uploadError) => {
    if (uploadError) {
      setNotice(
        req,
        uploadError.code === "LIMIT_FILE_SIZE"
          ? "The PDF must be 5 MB or smaller."
          : "Upload one PDF file, up to 5 MB.",
        "error",
      );
      return res.redirect("/student/profile");
    }
    next();
  });
}
const catalogValidation = [
  body("catalogName")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Enter a name of 2–100 characters."),
];
router.get("/", (req, res) =>
  res.redirect(req.session.user ? "/dashboard" : "/login"),
);
router.get("/login", authController.showLogin);
router.post("/login", loginValidation, authController.login);
router.get("/register/student", authController.showStudentRegistration);
router.post(
  "/register/student",
  studentRegistrationValidation,
  authController.registerStudent,
);
router.get("/register/company", authController.showCompanyRegistration);
router.post(
  "/register/company",
  companyRegistrationValidation,
  authController.registerCompany,
);
router.post("/logout", requireLogin, authController.logout);
router.get("/dashboard", requireLogin, adminController.showDashboard);
router.get("/cv/:studentId", requireLogin, studentController.downloadCv);
router.use("/student", requireLogin, requireStudent);
router.get("/student/profile", studentController.showStudentProfile);
router.post(
  "/student/profile",
  studentProfileValidation,
  studentController.updateStudentProfile,
);
router.post("/student/cv", receiveCv, studentController.uploadCv);
router.post("/student/submit", studentController.submitApplication);
router.get("/student/results", studentController.showStudentResults);
router.use("/company", requireLogin, requireCompany);
router.get("/company/profile", companyController.showCompanyForm);
router.post(
  "/company/profile",
  companyProfileValidation,
  companyController.updateCompany,
);
router.get("/company/students", companyController.showAssignedStudents);
router.use("/admin", requireLogin, requireAdmin);
router.get("/admin", adminController.showDashboard);
router.post("/admin/deadline", adminController.saveDeadline);
router.get("/admin/departments", adminController.showCatalog);
router.post(
  "/admin/departments/add",
  catalogValidation,
  adminController.saveCatalog,
);
router.post(
  "/admin/departments/:recordId/edit",
  catalogValidation,
  adminController.saveCatalog,
);
router.post(
  "/admin/departments/:recordId/delete",
  adminController.deleteCatalog,
);
router.get("/admin/sectors", adminController.showCatalog);
router.post(
  "/admin/sectors/add",
  catalogValidation,
  adminController.saveCatalog,
);
router.post(
  "/admin/sectors/:recordId/edit",
  catalogValidation,
  adminController.saveCatalog,
);
router.post("/admin/sectors/:recordId/delete", adminController.deleteCatalog);
router.get("/admin/companies", adminController.showCompanies);
router.get("/admin/companies/add", companyController.showCompanyForm);
router.post(
  "/admin/companies/add",
  companyRegistrationValidation,
  companyProfileValidation,
  companyController.updateCompany,
);
router.get(
  "/admin/companies/:companyId/edit",
  companyController.showCompanyForm,
);
router.post(
  "/admin/companies/:companyId/edit",
  companyProfileValidation,
  companyController.updateCompany,
);
router.post(
  "/admin/companies/:companyId/delete",
  adminController.deleteCompany,
);
router.get("/admin/students", adminController.showStudents);
router.get("/admin/students/:studentId", adminController.showEvaluation);
router.post(
  "/admin/students/:studentId/evaluate",
  body("evaluationScore")
    .notEmpty()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Enter a score between 0 and 100."),
  adminController.saveEvaluation,
);
router.get("/admin/matching", adminController.showMatching);
router.post("/admin/matching/generate", adminController.generateMatches);
router.post(
  "/admin/matching/add",
  body("studentId").isInt({ min: 1 }),
  body("companyId").isInt({ min: 1 }),
  adminController.createManualMatch,
);
router.post("/admin/matching/:matchId/remove", adminController.removeMatch);
router.post("/admin/matching/finalize", adminController.confirmMatches);
router.post("/admin/matching/reopen", adminController.reopenMatching);
router.get("/admin/reports", adminController.showReports);
export default router;
