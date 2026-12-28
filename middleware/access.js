import { randomBytes } from "node:crypto";
export function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect("/login");
  next();
}
export function requireAdmin(req, res, next) {
  if (req.session.user?.userRole !== "admin")
    return res.status(403).render("message", {
      title: "Access denied",
      message: "This page is for Career Center administrators.",
    });
  next();
}
export function requireStudent(req, res, next) {
  if (req.session.user?.userRole !== "student")
    return res.status(403).render("message", {
      title: "Access denied",
      message: "This page is for students.",
    });
  next();
}
export function requireCompany(req, res, next) {
  if (req.session.user?.userRole !== "company")
    return res.status(403).render("message", {
      title: "Access denied",
      message: "This page is for company representatives.",
    });
  next();
}
export function preparePage(req, res, next) {
  if (!req.session.formToken)
    req.session.formToken = randomBytes(24).toString("hex");
  res.locals.formToken = req.session.formToken;
  res.locals.currentUser = req.session.user || null;
  res.locals.notice = req.session.notice || "";
  res.locals.noticeType = req.session.noticeType || "success";
  delete req.session.notice;
  delete req.session.noticeType;
  next();
}
export function checkFormToken(req, res, next) {
  if (req.method !== "POST") return next();
  const submittedToken = req.body?.formToken || req.query.formToken;
  if (submittedToken !== req.session.formToken)
    return res.status(403).render("message", {
      title: "Form expired",
      message: "Reload the page and submit the form again.",
    });
  next();
}
export function setNotice(req, message, noticeType = "success") {
  req.session.notice = message;
  req.session.noticeType = noticeType;
}
