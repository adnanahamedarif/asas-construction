const mongoose = require("mongoose");

const homeContentSchema = new mongoose.Schema(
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

const HomeContent = mongoose.model("HomeContent", homeContentSchema);

module.exports = HomeContent;