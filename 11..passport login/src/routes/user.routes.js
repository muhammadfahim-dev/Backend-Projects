import express from "express";
import { registerUser } from "../controllers/user.controllers.js";
import passport from "passport";

const router = express.Router();

router.route("/register").get((req, res) => {
  res.render("register");
});

router.route("/login").get((req, res) => {
  res.render("login");
});

router.route("/register").post(registerUser);

router.route("/login").post(
  passport.authenticate("local", {
    successRedirect: "/users/dashboard",
    failureRedirect: "/users/login",
  })
);
// (req, res, next) => {
// passport.authenticate("local", (err, user, info) => {
//   if (err) return next(err);
//   if (!user) {
//     console.log("Auth failed:", info.message);
//     return res.redirect("/users/login");
//   }

//   req.logIn(user, (err) => {
//     if (err) return next(err);
//     console.log("User logged in:", user);
//     return res.redirect("/users/dashboard");
//   });
// })(req, res, next);
// });

router.get("/dashboard", (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect("/users/login");
  }
  res.render("dashboard");
});

export default router;
