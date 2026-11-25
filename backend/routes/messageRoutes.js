const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Message = require("../models/Message");
const verifyAdmin = require("../middleware/verifyAdmin");

// Public: receive a message from the Contact page.
router.post("/", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const message = String(req.body.message || "").trim();

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email and message are required." });
    }
    if (name.length > 100 || email.length > 150 || message.length > 5000) {
      return res.status(400).json({ message: "One or more fields are too long." });
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const savedMessage = await Message.create({ name, email, message });
    res.status(201).json({
      message: "Your message has been sent successfully.",
      id: savedMessage._id
    });
  } catch (error) {
    console.error("Create contact message error:", error);
    res.status(500).json({ message: "Could not send your message right now." });
  }
});

// Admin: list all messages, newest first.
router.get("/admin/all", verifyAdmin, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ messages });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ message: "Could not load messages." });
  }
});

// Admin: mark a message read or unread.
router.patch("/:id/read", verifyAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid message ID." });
    }
    if (typeof req.body.isRead !== "boolean") {
      return res.status(400).json({ message: "isRead must be true or false." });
    }
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { isRead: req.body.isRead },
      { new: true, runValidators: true }
    );
    if (!message) return res.status(404).json({ message: "Message not found." });
    res.status(200).json({ message: "Message status updated.", item: message });
  } catch (error) {
    console.error("Update message status error:", error);
    res.status(500).json({ message: "Could not update message status." });
  }
});

// Admin: delete a message.
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid message ID." });
    }
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) return res.status(404).json({ message: "Message not found." });
    res.status(200).json({ message: "Message deleted successfully." });
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({ message: "Could not delete message." });
  }
});

module.exports = router;
