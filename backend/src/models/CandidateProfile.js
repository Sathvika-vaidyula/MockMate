
const mongoose = require("mongoose");

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    education: {
      type: String,
      trim: true,
    },

    experience: {
      type: String,
      default: "Fresher",
    },

    skills: {
      type: [String],
      default: [],
    },

    preferredTechnologies: {
      type: [String],
      default: [],
    },

    bio: {
      type: String,
      maxlength: 500,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "CandidateProfile",
  candidateProfileSchema
);
