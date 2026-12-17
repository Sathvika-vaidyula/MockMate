
const mongoose = require("mongoose");
const InterviewerProfile = require("../models/InterviewerProfile");

// Get all approved interviewers
const getApprovedInterviewers = async (req, res) => {
  try {
    const interviewers = await InterviewerProfile.find({
      approvalStatus: "approved",
    })
      .populate("user", "name email")
      .select("-availability");

    return res.status(200).json({
      message: "Approved interviewers retrieved successfully",
      count: interviewers.length,
      interviewers,
    });
  } catch (error) {
    console.error("Get approved interviewers error:", error);

    return res.status(500).json({
      message: "Server error while retrieving interviewers",
    });
  }
};

// Get a single approved interviewer with availability slots
const getInterviewerById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate interviewer profile ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interviewer profile ID",
      });
    }

    const interviewer = await InterviewerProfile.findOne({
      _id: id,
      approvalStatus: "approved",
    })
      .populate("user", "name email")
      .select("+availability");

    if (!interviewer) {
      return res.status(404).json({
        message: "Approved interviewer not found",
      });
    }

    return res.status(200).json({
      message: "Interviewer details retrieved successfully",
      interviewer: {
        _id: interviewer._id,
        user: interviewer.user,
        currentRole: interviewer.currentRole,
        company: interviewer.company,
        experience: interviewer.experience,
        skills: interviewer.skills,
        expertise: interviewer.expertise,
        hourlyRate: interviewer.hourlyRate,
        approvalStatus: interviewer.approvalStatus,
        availability: interviewer.availability.map((slot) => ({
          _id: slot._id,
          date: slot.date,
          startTime: slot.startTime,
          endTime: slot.endTime,
          isBooked: slot.isBooked,
        })),
      },
    });
  } catch (error) {
    console.error("Get interviewer error:", error);

    return res.status(500).json({
      message: "Server error while retrieving interviewer",
    });
  }
};

module.exports = {
  getApprovedInterviewers,
  getInterviewerById,
};
