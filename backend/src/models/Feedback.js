
const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true,
    },

    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    interviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    overallRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    technicalRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    problemSolvingRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    strengths: {
      type: String,
      required: true,
      trim: true,
    },

    areasForImprovement: {
      type: String,
      required: true,
      trim: true,
    },

    comments: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);