import { body, validationResult } from "express-validator";
export const loginValidation = [
  body("email")
    .trim()
    .isEmail()
    .isLength({ max: 160 })
    .withMessage("Enter a valid email address."),
  body("password")
    .isString()
    .isLength({ min: 1, max: 72 })
    .withMessage("Enter your password (up to 72 characters)."),
];
export const studentRegistrationValidation = [
  body("studentNumber")
    .trim()
    .matches(/^\d{8}$/)
    .withMessage("Student ID must contain eight digits."),
  body("givenName")
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage("Enter a name of up to 60 characters."),
  body("familyName")
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage("Enter a surname of up to 60 characters."),
  body("email")
    .trim()
    .isEmail()
    .isLength({ max: 160 })
    .custom((email) => /^[^@]+@(?:[a-z0-9-]+\.)*bilkent\.edu\.tr$/i.test(email))
    .withMessage("Use your Bilkent email address."),
  body("password")
    .isString()
    .isLength({ min: 5, max: 72 })
    .withMessage("Use a password of 5–72 characters."),
  body("departmentId").isInt({ min: 1 }).withMessage("Choose a department."),
];
export const companyRegistrationValidation = [
  body("companyName")
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Enter a company name (2–120 characters)."),
  body("representativeName")
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Enter the representative name (2–120 characters)."),
  body("email")
    .trim()
    .isEmail()
    .isLength({ max: 160 })
    .withMessage("Enter a valid email address."),
  body("password")
    .isString()
    .isLength({ min: 5, max: 72 })
    .withMessage("Use a password of 5–72 characters."),
];
export const studentProfileValidation = [
  body("givenName")
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage("Enter your name (up to 60 characters)."),
  body("familyName")
    .trim()
    .isLength({ min: 1, max: 60 })
    .withMessage("Enter your surname (up to 60 characters)."),
  body("departmentId").isInt({ min: 1 }).withMessage("Choose a department."),
  body("cgpa")
    .notEmpty()
    .isFloat({ min: 0, max: 4 })
    .withMessage("CGPA must be between 0.00 and 4.00."),
  body("interviewLanguage")
    .isIn(["English", "Turkish", "Both"])
    .withMessage("Choose an interview language."),
];
export const companyProfileValidation = [
  body("companyName")
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Enter a company name (2–120 characters)."),
  body("representativeName")
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Enter the representative name (2–120 characters)."),
  body("companyDescription")
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Description cannot exceed 2,000 characters."),
  body("interviewLanguage")
    .isIn(["English", "Turkish", "Both"])
    .withMessage("Choose an interview language."),
  body("interviewQuota")
    .isInt({ min: 0, max: 1000 })
    .withMessage("Quota must be a whole number between 0 and 1,000."),
  body("minimumCgpa")
    .optional({ values: "falsy" })
    .isFloat({ min: 0, max: 4 })
    .withMessage("Minimum CGPA must be between 0 and 4, or blank."),
];
export function getFormErrors(req) {
  const validationErrors = validationResult(req);
  return validationErrors.isEmpty() ? {} : validationErrors.mapped();
}
