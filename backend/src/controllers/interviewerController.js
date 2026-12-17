
const InterviewerProfile = require("../models/InterviewerProfile");

// Create interviewer profile
const createInterviewerProfile = async (req, res) => {
  try {
    const {
      currentRole,
      company,
      experience,
      skills,
      expertise,
      hourlyRate,
    } = req.body;

    if (
      !currentRole ||
      !company ||
      experience === undefined ||
      !skills ||
      !Array.isArray(skills) ||
      skills.length === 0
    ) {
      return res.status(400).json({
        message: "Please provide role, company, experience and skills",
      });
    }

    const existingProfile = await InterviewerProfile.findOne({
      user: req.user.id,
    });

    if (existingProfile) {
      return res.status(409).json({
        message: "Interviewer profile already exists",
      });
    }

    const profile = await InterviewerProfile.create({
      user: req.user.id,
      currentRole,
      company,
      experience,
      skills,
      expertise,
      hourlyRate,
      approvalStatus: "pending",
    });

    return res.status(201).json({
      message: "Interviewer profile created successfully. Awaiting admin approval.",
      profile,
    });
  } catch (error) {
    console.error("Create interviewer profile error:", error);

    return res.status(500).json({
      message: "Server error while creating interviewer profile",
    });
  }
};

// Get interviewer profile
const getInterviewerProfile = async (req, res) => {
  try {
    const profile = await InterviewerProfile.findOne({
      user: req.user.id,
    }).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({
        message: "Interviewer profile not found",
      });
    }

    return res.status(200).json({
      message: "Interviewer profile retrieved successfully",
      profile,
    });
  } catch (error) {
    console.error("Get interviewer profile error:", error);

    return res.status(500).json({
      message: "Server error while retrieving interviewer profile",
    });
  }
};

// Update interviewer profile
const updateInterviewerProfile = async (req, res) => {
  try {
    const allowedFields = [
      "currentRole",
      "company",
      "experience",
      "skills",
      "expertise",
      "hourlyRate",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Do not allow users to update their own approval status.
    const profile = await InterviewerProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({
        message: "Interviewer profile not found",
      });
    }

    // Require admin approval again after profile changes.
    if (profile.approvalStatus === "approved") {
      profile.approvalStatus = "pending";
      await profile.save();
    }

    return res.status(200).json({
      message: "Interviewer profile updated successfully",
      profile,
    });
  } catch (error) {
    console.error("Update interviewer profile error:", error);

    return res.status(500).json({
      message: "Server error while updating interviewer profile",
    });
  }
};

module.exports = {
  createInterviewerProfile,
  getInterviewerProfile,
  updateInterviewerProfile,
};
