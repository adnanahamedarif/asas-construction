const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.cookies.adminToken;
    if (!token) return res.status(401).json({ message: "Access denied. Please login first." });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "admin") return res.status(403).json({ message: "Admin access only." });

    const admin = await Admin.findById(decoded.id).select("tokenVersion");
    if (!admin || (decoded.tokenVersion ?? 0) !== (admin.tokenVersion ?? 0)) {
      res.clearCookie("adminToken", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" });
      return res.status(401).json({ message: "Your session has expired. Please log in again." });
    }
    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired session. Please login again." });
  }
};

module.exports = verifyAdmin;
