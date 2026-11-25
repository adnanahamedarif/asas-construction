const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const verifyAdmin = require("../middleware/verifyAdmin");
const router = express.Router();

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 24 * 60 * 60 * 1000
};
const clearCookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" };

// POST /api/admin/login
router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return res.status(400).json({ message: "Please enter email and password." });

    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(401).json({ message: "Email or password is incorrect." });
    const passwordMatch = await bcrypt.compare(password, admin.password);
    if (!passwordMatch) return res.status(401).json({ message: "Email or password is incorrect." });

    const token = jwt.sign({ id: admin._id, role: "admin", tokenVersion: admin.tokenVersion ?? 0 }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.cookie("adminToken", token, cookieOptions);
    return res.json({ message: "Login successful.", username: admin.username, email: admin.email });
  } catch (error) {
    console.error("Admin login error:", error.message);
    return res.status(500).json({ message: "Unable to log in right now." });
  }
});

// GET /api/admin/verify
router.get("/verify", verifyAdmin, (req, res) => res.json({ loggedIn: true }));

// GET /api/admin/profile
router.get("/profile", verifyAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.id).select("username email");
    if (!admin) return res.status(404).json({ message: "Admin account not found." });
    return res.json({ username: admin.username, email: admin.email });
  } catch (error) {
    return res.status(500).json({ message: "Could not load admin account." });
  }
});

// PATCH /api/admin/change-email
router.patch("/change-email", verifyAdmin, async (req, res) => {
  try {
    const newEmail = String(req.body.newEmail || "").trim().toLowerCase();
    const currentPassword = String(req.body.currentPassword || "");
    if (!newEmail || !currentPassword) return res.status(400).json({ message: "Please enter the new email and current password." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) return res.status(400).json({ message: "Please enter a valid email address." });

    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ message: "Admin account not found." });
    if (!(await bcrypt.compare(currentPassword, admin.password))) return res.status(400).json({ message: "Current password is incorrect." });
    const existing = await Admin.findOne({ email: newEmail, _id: { $ne: admin._id } });
    if (existing) return res.status(409).json({ message: "This email is already being used by another account." });

    admin.email = newEmail;
    admin.tokenVersion = (admin.tokenVersion ?? 0) + 1;
    await admin.save();
    res.clearCookie("adminToken", clearCookieOptions);
    return res.json({ message: "Email updated successfully. Please log in again with your new email." });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This email is already being used by another account." });
    console.error("Change admin email error:", error.message);
    return res.status(500).json({ message: "Could not update email. Please try again." });
  }
});

// PATCH /api/admin/change-password
router.patch("/change-password", verifyAdmin, async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    if (!currentPassword || !newPassword) return res.status(400).json({ message: "Please enter your current and new password." });
    if (newPassword.length < 8) return res.status(400).json({ message: "New password must be at least 8 characters." });

    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ message: "Admin account not found." });
    if (!(await bcrypt.compare(currentPassword, admin.password))) return res.status(400).json({ message: "Current password is incorrect." });
    if (await bcrypt.compare(newPassword, admin.password)) return res.status(400).json({ message: "Please choose a password different from your current password." });

    admin.password = await bcrypt.hash(newPassword, 12);
    admin.tokenVersion = (admin.tokenVersion ?? 0) + 1;
    await admin.save();
    res.clearCookie("adminToken", clearCookieOptions);
    return res.json({ message: "Password updated successfully. Please log in again with your new password." });
  } catch (error) {
    console.error("Change admin password error:", error.message);
    return res.status(500).json({ message: "Could not update password. Please try again." });
  }
});

// POST /api/admin/logout
router.post("/logout", (req, res) => {
  res.clearCookie("adminToken", clearCookieOptions);
  return res.json({ message: "Logged out successfully." });
});

module.exports = router;
