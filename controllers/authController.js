import bcrypt from "bcrypt";
import {
  getUserByEmail,
  registerStudentAccount,
  registerCompanyAccount,
} from "../models/authModel.js";
import { getDepartments } from "../models/programModel.js";
import { getFormErrors } from "../middleware/validation.js";
import { setNotice } from "../middleware/access.js";
import { friendlyError } from "./formHelpers.js";

export function showLogin(req, res) {
  if (req.session.user) return res.redirect("/dashboard");
  res.render("login", { title: "Welcome back", form: {}, errorList: {} });
}
export async function login(req, res, next) {
  const errorList = getFormErrors(req);
  if (Object.keys(errorList).length)
    return res
      .status(422)
      .render("login", { title: "Welcome back", form: req.body, errorList });
  const userRecord = await getUserByEmail(req.body.email);
  if (
    !userRecord ||
    !(await bcrypt.compare(req.body.password, userRecord.passwordHash))
  ) {
    return res.status(422).render("login", {
      title: "Welcome back",
      form: req.body,
      errorList: { general: { msg: "Email or password is incorrect." } },
    });
  }
  req.session.regenerate((sessionError) => {
    if (sessionError) return next(sessionError);
    req.session.user = {
      userId: userRecord.userId,
      displayName: userRecord.displayName,
      userRole: userRecord.userRole,
    };
    req.session.save((saveError) =>
      saveError ? next(saveError) : res.redirect("/dashboard"),
    );
  });
}
export async function showStudentRegistration(req, res) {
  res.render("register-student", {
    title: "Student registration",
    form: {},
    errorList: {},
    departments: await getDepartments(),
  });
}
export async function registerStudent(req, res) {
  const errorList = getFormErrors(req);
  const departments = await getDepartments();
  if (
    !departments.some(
      (departmentRecord) =>
        departmentRecord.departmentId === Number(req.body.departmentId),
    )
  )
    errorList.departmentId = { msg: "Choose an existing department." };
  if (!Object.keys(errorList).length) {
    try {
      const passwordHash = await bcrypt.hash(req.body.password, 10);
      await registerStudentAccount(req.body, passwordHash);
      setNotice(
        req,
        "Your account is ready. Sign in to complete your application.",
      );
      return res.redirect("/login");
    } catch (registrationError) {
      errorList.general = { msg: friendlyError(registrationError) };
    }
  }
  res.status(422).render("register-student", {
    title: "Student registration",
    form: req.body,
    errorList,
    departments,
  });
}
export function showCompanyRegistration(req, res) {
  res.render("register-company", {
    title: "Company registration",
    form: {},
    errorList: {},
  });
}
export async function registerCompany(req, res) {
  const errorList = getFormErrors(req);
  if (!Object.keys(errorList).length) {
    try {
      const passwordHash = await bcrypt.hash(req.body.password, 10);
      await registerCompanyAccount(req.body, passwordHash);
      setNotice(
        req,
        "Your company account is ready. Sign in to set interview preferences.",
      );
      return res.redirect("/login");
    } catch (registrationError) {
      errorList.general = { msg: friendlyError(registrationError) };
    }
  }
  res.status(422).render("register-company", {
    title: "Company registration",
    form: req.body,
    errorList,
  });
}
export function logout(req, res, next) {
  req.session.destroy((sessionError) => {
    if (sessionError) return next(sessionError);
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
}
