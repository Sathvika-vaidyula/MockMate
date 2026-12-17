
const mongoose = require("mongoose");
const Feedback = require("../models/Feedback");
const Booking = require("../models/Booking");

// Interviewer submits feedback
const submitFeedback = async (req, res) => {
  try {
    const {
      bookingId,
      overallRating,
      technicalRating,
      problemSolvingRating,
      strengths,
      areasForImprovement,
      comments,
    } = req.body;

    if (
      !bookingId ||
      overallRating === undefined ||
      technicalRating === undefined ||
      problemSolvingRating === undefined ||
      !strengths?.trim() ||
      !areasForImprovement?.trim()
    ) {
      return res.status(400).json({
        message: "Please provide all required feedback fields",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const ratings = [
      overallRating,
      technicalRating,
      problemSolvingRating,
    ];

    if (
      !ratings.every(
        (rating) =>
          Number.isInteger(rating) && rating >= 1 && rating <= 5
      )
    ) {
      return res.status(400).json({
        message: "Ratings must be whole numbers between 1 and 5",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      interviewer: req.user.id,
      status: "completed",
    });

    if (!booking) {
      return res.status(404).json({
        message: "Completed interview not found",
      });
    }

    const existingFeedback = await Feedback.findOne({
      booking: bookingId,
    });

    if (existingFeedback) {
      return res.status(409).json({
        message: "Feedback has already been submitted for this interview",
      });
    }

    const feedback = await Feedback.create({
      booking: booking._id,
      candidate: booking.candidate,
      interviewer: booking.interviewer,
      overallRating,
      technicalRating,
      problemSolvingRating,
      strengths: strengths.trim(),
      areasForImprovement: areasForImprovement.trim(),
      comments: comments?.trim() || "",
    });

    return res.status(201).json({
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    console.error("Submit feedback error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Feedback has already been submitted",
      });
    }

    return res.status(500).json({
      message: "Server error while submitting feedback",
    });
  }
};

// Interviewer views feedback they have submitted
const getInterviewerFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({
      interviewer: req.user.id,
    })
      .populate("candidate", "name email")
      .populate("booking", "scheduledAt startTime endTime status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Feedback retrieved successfully",
      count: feedback.length,
      feedback,
    });
  } catch (error) {
    console.error("Get interviewer feedback error:", error);

    return res.status(500).json({
      message: "Server error while retrieving feedback",
    });
  }
};

// Candidate views feedback for their own completed booking
const getCandidateFeedback = async (req, res) => {
  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      candidate: req.user.id,
      status: "completed",
    });

    if (!booking) {
      return res.status(404).json({
        message: "Completed booking not found",
      });
    }

    const feedback = await Feedback.findOne({
      booking: booking._id,
      candidate: req.user.id,
    })
      .populate("interviewer", "name email")
      .populate("booking", "scheduledAt startTime endTime status");

    if (!feedback) {
      return res.status(404).json({
        message: "Feedback has not been submitted yet",
      });
    }

    return res.status(200).json({
      message: "Interview feedback retrieved successfully",
      feedback,
    });
  } catch (error) {
    console.error("Get candidate feedback error:", error);

    return res.status(500).json({
      message: "Server error while retrieving candidate feedback",
    });
  }
};

module.exports = {
  submitFeedback,
  getInterviewerFeedback,
  getCandidateFeedback,
};
