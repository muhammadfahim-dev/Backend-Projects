import express from "express";
import {
  register,
  login,
  sendResetEmail,
  verifyResetToken,
  resetPassword,
} from "../controllers/user.controllers.js";

const router = express.Router();

// 🔹 Auth
router.post("/register", register);
router.post("/login", login);

// 🔹 Forgot / Reset Password
router.post("/forgot-password", sendResetEmail);
router.get("/verify-reset/:token", verifyResetToken);
router.post("/reset-password/:token", resetPassword);

export default router;
