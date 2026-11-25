const express = require("express");
const router = express.Router();
const CompanySettings = require("../models/CompanySettings");
const verifyAdmin = require("../middleware/verifyAdmin");

const allowedFields = [
  "companyName", "tagline", "description", "email", "hours",
  "phone1", "phone2", "phone3", "whatsapp",
  "dhakaAddress", "gazipurAddress", "mapUrl",
  "facebook", "linkedin", "youtube", "instagram"
];

function cleanSettings(input) {
  const output = {};
  allowedFields.forEach(field => {
    if (input[field] !== undefined) output[field] = String(input[field] || "").trim();
  });
  return output;
}

// Public: Contact page reads the current company details.
router.get("/", async (req, res) => {
  try {
    let settings = await CompanySettings.findOne().lean();
    if (!settings) settings = new CompanySettings().toObject();
    res.status(200).json({ settings });
  } catch (error) {
    console.error("Get company settings error:", error);
    res.status(500).json({ message: "Could not load company settings." });
  }
});

// Admin only: save company details.
router.put("/", verifyAdmin, async (req, res) => {
  try {
    const payload = req.body.settings && typeof req.body.settings === "object"
      ? req.body.settings
      : req.body;

    const settingsData = cleanSettings(payload);
    if (!settingsData.companyName) {
      return res.status(400).json({ message: "Company name is required." });
    }

    if (settingsData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settingsData.email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const urlFields = ["mapUrl", "facebook", "linkedin", "youtube", "instagram"];
    for (const field of urlFields) {
      if (!settingsData[field]) continue;
      try {
        const parsed = new URL(settingsData[field]);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("Invalid protocol");
      } catch {
        return res.status(400).json({ message: `Please enter a valid URL for ${field}.` });
      }
    }

    const settings = await CompanySettings.findOneAndUpdate(
      {},
      { $set: settingsData },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.status(200).json({ message: "Company settings saved successfully.", settings });
  } catch (error) {
    console.error("Save company settings error:", error);
    res.status(500).json({ message: "Could not save company settings." });
  }
});

module.exports = router;
