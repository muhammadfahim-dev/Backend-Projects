import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { User } from "../models/user.model.js";
import { transporter } from "../config/mailer.js";

/* ----------------------------------------------------
   1️⃣ REGISTER USER
---------------------------------------------------- */
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check user exists
    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.json({ message: "User registered successfully", user });
  } catch (err) {
    console.log("Register Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ----------------------------------------------------
   2️⃣ LOGIN USER
---------------------------------------------------- */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "User not found" });

    // Match password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    // Generate JWT
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.log("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ----------------------------------------------------
   3️⃣ FORGOT PASSWORD (SEND EMAIL)
---------------------------------------------------- */
export const sendResetEmail = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) return res.status(404).json({ message: "User not found" });

    // Create reset token method from schema
    const resetToken = user.createPasswordResetToken();
    await user.save();

    const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    await transporter.sendMail({
      from: `"Support" <${process.env.USER_EMAIL}>`,
      to: user.email,
      subject: "Password Reset Request",
      html: `
        <h2>Password Reset</h2>
        <p>Click the link below to reset your password:</p>
        <a href="${resetURL}" target="_blank">${resetURL}</a>
        <p>This link expires in 10 minutes.</p>
      `,
    });

    res.json({ message: "Reset email sent" });
  } catch (err) {
    console.log("Email Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ----------------------------------------------------
   4️⃣ VERIFY RESET TOKEN
---------------------------------------------------- */
export const verifyResetToken = async (req, res) => {
  try {
    const hashed = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Invalid or expired token" });

    res.json({ message: "Valid token" });
  } catch (err) {
    console.log("Verify Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* ----------------------------------------------------
   5️⃣ RESET PASSWORD
---------------------------------------------------- */
export const resetPassword = async (req, res) => {
  try {
    const hashed = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Invalid or expired token" });

    // Update password
    user.password = await bcrypt.hash(req.body.password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.log("Reset Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
