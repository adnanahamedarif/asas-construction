const express = require("express");
const router = express.Router();

const AboutContent = require("../models/AboutContent");
const verifyAdmin = require("../middleware/verifyAdmin");

// GET: Load About Page Content (Public)
router.get("/", async (req, res) => {
  try {
    const aboutContent = await AboutContent.findOne();

    res.status(200).json({
      content: aboutContent ? aboutContent.content : null
    });

  } catch (error) {
    console.error("Get About Content Error:", error);

    res.status(500).json({
      message: "Failed to load About page content."
    });
  }
});


// PUT: Save or Update About Page Content (Admin Only)
router.put("/", verifyAdmin, async (req, res) => {
  try {
    const { content } = req.body;

    // Validate content
    if (
      !content ||
      typeof content !== "object" ||
      Array.isArray(content)
    ) {
      return res.status(400).json({
        message: "Valid About page content is required."
      });
    }

    // Save or update content
    const aboutContent = await AboutContent.findOneAndUpdate(
      {},
      {
        $set: {
          content: content
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    res.status(200).json({
      message: "About page content saved successfully.",
      content: aboutContent.content
    });

  } catch (error) {
    console.error("Save About Content Error:", error);

    res.status(500).json({
      message: "Failed to save About page content."
    });
  }
});

module.exports = router;