const express = require("express");
const router = express.Router();

const HomeContent = require("../models/HomeContent");
const verifyAdmin = require("../middleware/verifyAdmin");

// GET: Load homepage content
router.get("/", async (req, res) => {
  try {
    const homeContent = await HomeContent.findOne();

    if (!homeContent) {
      return res.status(200).json({
        content: null,
        message: "No homepage content found."
      });
    }

    res.status(200).json({
      content: homeContent.content
    });

  } catch (error) {
    console.error("Get Home Content Error:", error);

    res.status(500).json({
      message: "Failed to load homepage content."
    });
  }
});


// PUT: Save or update homepage content (Admin only)
router.put("/", verifyAdmin, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== "object" || Array.isArray(content)) {
      return res.status(400).json({
        message: "Valid homepage content is required."
      });
    }

    const homeContent = await HomeContent.findOneAndUpdate(
      {},
      {
        $set: {
          content: content
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.status(200).json({
      message: "Homepage content saved successfully.",
      content: homeContent.content
    });

  } catch (error) {
    console.error("Save Home Content Error:", error);

    res.status(500).json({
      message: "Failed to save homepage content."
    });
  }
});

module.exports = router;