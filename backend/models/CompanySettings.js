const mongoose = require("mongoose");

const companySettingsSchema = new mongoose.Schema({
  companyName: { type: String, trim: true, maxlength: 150, default: "ASAS Construction & Consultancy" },
  tagline: { type: String, trim: true, maxlength: 200, default: "The Ultimate Dream Maker" },
  description: { type: String, trim: true, maxlength: 500, default: "Building confidence, creating value, and shaping possibilities for the future." },
  email: { type: String, trim: true, lowercase: true, maxlength: 150, default: "asasconstructionconsultancy@gmail.com" },
  hours: { type: String, trim: true, maxlength: 120, default: "Sat – Thu, 9:00 AM – 6:00 PM" },
  phone1: { type: String, trim: true, maxlength: 30, default: "09613 245245" },
  phone2: { type: String, trim: true, maxlength: 30, default: "01708 676509" },
  phone3: { type: String, trim: true, maxlength: 30, default: "01931 729320" },
  whatsapp: { type: String, trim: true, maxlength: 20, default: "8801708676509" },
  dhakaAddress: { type: String, trim: true, maxlength: 400, default: "Road No. 20, Sector-10, Uttara Model Town, Dhaka-1230, Bangladesh." },
  gazipurAddress: { type: String, trim: true, maxlength: 400, default: "House No. 722/2, Block C, Gazipur Chowrasta, Gazipur-1702, Bangladesh." },
  mapUrl: { type: String, trim: true, maxlength: 1000, default: "" },
  facebook: { type: String, trim: true, maxlength: 300, default: "" },
  linkedin: { type: String, trim: true, maxlength: 300, default: "" },
  youtube: { type: String, trim: true, maxlength: 300, default: "" },
  instagram: { type: String, trim: true, maxlength: 300, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("CompanySettings", companySettingsSchema);
