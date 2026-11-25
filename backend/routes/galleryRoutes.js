const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const Gallery = require("../models/Gallery");
const verifyAdmin = require("../middleware/verifyAdmin");

const router = express.Router();
const uploadDir = path.join(__dirname, "..", "uploads", "gallery");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG, PNG or WEBP images are allowed."));
  }
});

function removeUploadedFile(imagePath) {
  if (!imagePath || !imagePath.startsWith("/uploads/gallery/")) return;
  const filePath = path.join(__dirname, "..", imagePath.replace(/^\/+/, ""));
  fs.unlink(filePath, () => {});
}

// Public: published gallery photos only
router.get("/", async (req, res) => {
  try {
    const photos = await Gallery.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 });
    res.status(200).json({ photos });
  } catch (error) {
    console.error("Get Gallery Error:", error);
    res.status(500).json({ message: "Failed to load gallery photos." });
  }
});

// Admin: all photos, including hidden
router.get("/admin/all", verifyAdmin, async (req, res) => {
  try {
    const photos = await Gallery.find().sort({ sortOrder: 1, createdAt: -1 });
    res.status(200).json({ photos });
  } catch (error) {
    console.error("Get Admin Gallery Error:", error);
    res.status(500).json({ message: "Failed to load gallery photos." });
  }
});

router.post("/", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const { title, subtitle, category, isActive, sortOrder } = req.body;
    if (!title || !req.file) return res.status(400).json({ message: "Photo title and image are required." });
    const photo = await Gallery.create({
      title: title.trim(),
      subtitle: subtitle || "",
      category,
      image: `/uploads/gallery/${req.file.filename}`,
      isActive: isActive !== "false",
      sortOrder: Number(sortOrder) || 0
    });
    res.status(201).json({ message: "Gallery photo uploaded successfully.", photo });
  } catch (error) {
    if (req.file) removeUploadedFile(`/uploads/gallery/${req.file.filename}`);
    console.error("Create Gallery Error:", error);
    res.status(500).json({ message: "Failed to upload gallery photo." });
  }
});

router.put("/:id", verifyAdmin, upload.single("image"), async (req, res) => {
  try {
    const photo = await Gallery.findById(req.params.id);
    if (!photo) {
      if (req.file) removeUploadedFile(`/uploads/gallery/${req.file.filename}`);
      return res.status(404).json({ message: "Gallery photo not found." });
    }
    const oldImage = photo.image;
    photo.title = req.body.title?.trim() || photo.title;
    photo.subtitle = req.body.subtitle ?? photo.subtitle;
    photo.category = req.body.category || photo.category;
    photo.isActive = req.body.isActive === undefined ? photo.isActive : req.body.isActive !== "false";
    photo.sortOrder = req.body.sortOrder === undefined ? photo.sortOrder : (Number(req.body.sortOrder) || 0);
    if (req.file) photo.image = `/uploads/gallery/${req.file.filename}`;
    await photo.save();
    if (req.file) removeUploadedFile(oldImage);
    res.status(200).json({ message: "Gallery photo updated successfully.", photo });
  } catch (error) {
    if (req.file) removeUploadedFile(`/uploads/gallery/${req.file.filename}`);
    console.error("Update Gallery Error:", error);
    res.status(500).json({ message: "Failed to update gallery photo." });
  }
});

router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const photo = await Gallery.findByIdAndDelete(req.params.id);
    if (!photo) return res.status(404).json({ message: "Gallery photo not found." });
    removeUploadedFile(photo.image);
    res.status(200).json({ message: "Gallery photo deleted successfully." });
  } catch (error) {
    console.error("Delete Gallery Error:", error);
    res.status(500).json({ message: "Failed to delete gallery photo." });
  }
});

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Image must be 5 MB or smaller." });
  }
  if (error) return res.status(400).json({ message: error.message || "Gallery upload failed." });
  next();
});

module.exports = router;
