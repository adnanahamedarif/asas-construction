const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  subtitle: { type: String, trim: true, maxlength: 200, default: "" },
  category: { type: String, enum: ["projects", "team", "training"], required: true, default: "projects" },
  image: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model("Gallery", gallerySchema);
