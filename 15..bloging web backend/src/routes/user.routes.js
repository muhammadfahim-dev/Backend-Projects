const express = require("express");
const User = require("../models/user.model");

const router = express.Router();

router.get("/signup", (req, res) => {
  res.render("signup");
});

router.get("/signin", (req, res) => {
  res.render("signin");
});

router.post("/signup", async (req, res) => {
  const { fullName, email, password } = req.body;

  await User.create({
    fullName,
    email,
    password,
  });

  res.redirect("/");
});

router.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  try {
    const token = await User.matchPasswordAndGenerateToken(email, password);
  
    return res.cookie("token", token).redirect("/");
  } catch (error) {
    res.render("signin", {
      error : "Email or Password incorrect"
    });
  }
});

router.get("/logout", (req, res)=>{
  return res.clearCookie("token").redirect("/")
})

module.exports = router;
