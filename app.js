import "dotenv/config";
import express from "express";
import session from "express-session";
import { mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { preparePage, checkFormToken } from "./middleware/access.js";
import appRoutes from "./routes/appRoutes.js";

mkdirSync("uploads/cvs", { recursive: true });
export const app = express();
app.disable("x-powered-by");
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false, limit: "64kb" }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 8 * 60 * 60 * 1000 },
  }),
);
app.use(preparePage);
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "same-origin");
  next();
});
app.use(checkFormToken);
app.use(appRoutes);
app.use((req, res) =>
  res.status(404).render("message", {
    title: "Page not found",
    message: "The page you requested does not exist.",
  }),
);
app.use((applicationError, req, res, next) => {
  console.error(applicationError);
  if (res.headersSent) return next(applicationError);
  res.status(500).render("message", {
    title: "Something went wrong",
    message:
      "The request could not be completed. Check that MySQL is running and the database has been initialized.",
  });
});
