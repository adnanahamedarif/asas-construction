const mongoose = require("mongoose");

const aboutContentSchema = new mongoose.Schema(
  {
    content: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const AboutContent = mongoose.model(
  "AboutContent",
  aboutContentSchema
);

module.exports = AboutContent;