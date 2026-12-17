
const CandidateProfile = require("../models/CandidateProfile");

// Create candidate profile
const createCandidateProfile = async (req, res) => {
  try {
    const { education, experience, skills, preferredTechnologies, bio } =
      req.body;

    // Check whether profile already exists
    const existingProfile = await CandidateProfile.findOne({
      user: req.user.id,
    });

    if (existingProfile) {
      return res.status(409).json({
        message: "Candidate profile already exists",
      });
    }

    const profile = await CandidateProfile.create({
      user: req.user.id,
      education,
      experience,
      skills,
      preferredTechnologies,
      bio,
    });

    return res.status(201).json({
      message: "Candidate profile created successfully",
      profile,
    });
  } catch (error) {
    console.error("Create candidate profile error:", error);
    return res.status(500).json({
      message: "Server error while creating candidate profile",
    });
  }
};

// Get candidate profile
const getCandidateProfile = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({
      user: req.user.id,
    }).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({
        message: "Candidate profile not found",
      });
    }

    return res.status(200).json({
      message: "Candidate profile retrieved successfully",
      profile,
    });
  } catch (error) {
    console.error("Get candidate profile error:", error);
    return res.status(500).json({
      message: "Server error while retrieving candidate profile",
    });
  }
};

// Update candidate profile
const updateCandidateProfile = async (req, res) => {
  try {
    const allowedFields = [
      "education",
      "experience",
      "skills",
      "preferredTechnologies",
      "bio",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({
        message: "Candidate profile not found",
      });
    }

    return res.status(200).json({
      message: "Candidate profile updated successfully",
      profile,
    });
  } catch (error) {
    console.error("Update candidate profile error:", error);
    return res.status(500).json({
      message: "Server error while updating candidate profile",
    });
  }
};

module.exports = {
  createCandidateProfile,
  getCandidateProfile,
  updateCandidateProfile,
};
