
const InterviewerProfile = require("../models/InterviewerProfile");

// Add availability
const addAvailability = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({
        message: "Please provide date, start time and end time",
      });
    }

    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(`${date}T${endTime}:00`);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start <= new Date() ||
      end <= start
    ) {
      return res.status(400).json({
        message: "Please provide a valid future date and time range",
      });
    }

    const profile = await InterviewerProfile.findOne({
      user: req.user.id,
      approvalStatus: "approved",
    });

    if (!profile) {
      return res.status(403).json({
        message: "Your interviewer profile must be approved first",
      });
    }

    const slot = {
      date: new Date(`${date}T00:00:00`),
      startTime,
      endTime,
      isBooked: false,
    };

    profile.availability.push(slot);
    await profile.save();

    return res.status(201).json({
      message: "Availability added successfully",
      availability: profile.availability,
    });
  } catch (error) {
    console.error("Add availability error:", error);

    return res.status(500).json({
      message: "Server error while adding availability",
    });
  }
};

// Get my availability
const getMyAvailability = async (req, res) => {
  try {
    const profile = await InterviewerProfile.findOne({
      user: req.user.id,
    }).select("availability approvalStatus");

    if (!profile) {
      return res.status(404).json({
        message: "Interviewer profile not found",
      });
    }

    return res.status(200).json({
      message: "Availability retrieved successfully",
      approvalStatus: profile.approvalStatus,
      availability: profile.availability,
    });
  } catch (error) {
    console.error("Get availability error:", error);

    return res.status(500).json({
      message: "Server error while retrieving availability",
    });
  }
};

// Delete an unbooked availability slot
const deleteAvailability = async (req, res) => {
  try {
    const profile = await InterviewerProfile.findOne({
      user: req.user.id,
    });

    if (!profile) {
      return res.status(404).json({
        message: "Interviewer profile not found",
      });
    }

    const slot = profile.availability.id(req.params.slotId);

    if (!slot) {
      return res.status(404).json({
        message: "Availability slot not found",
      });
    }

    if (slot.isBooked) {
      return res.status(400).json({
        message: "Booked slots cannot be deleted",
      });
    }

    slot.deleteOne();
    await profile.save();

    return res.status(200).json({
      message: "Availability deleted successfully",
    });
  } catch (error) {
    console.error("Delete availability error:", error);

    return res.status(500).json({
      message: "Server error while deleting availability",
    });
  }
};

module.exports = {
  addAvailability,
  getMyAvailability,
  deleteAvailability,
};