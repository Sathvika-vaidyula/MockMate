
const mongoose = require("mongoose");

const User = require("../models/User");
const Booking = require("../models/Booking");
const InterviewerProfile = require("../models/InterviewerProfile");
const Feedback = require("../models/Feedback");

// ======================================
// 1. GET DASHBOARD STATISTICS
// ======================================

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalCandidates,
      totalInterviewers,
      totalBookings,
      pendingApprovals,
    ] = await Promise.all([
      User.countDocuments({ role: "candidate" }),
      User.countDocuments({ role: "interviewer" }),
      Booking.countDocuments(),
      InterviewerProfile.countDocuments({ approvalStatus: "pending" }),
    ]);

    return res.status(200).json({
      message: "Dashboard statistics retrieved successfully",
      stats: {
        totalCandidates,
        totalInterviewers,
        totalBookings,
        pendingApprovals,
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);
    return res.status(500).json({
      message: "Unable to retrieve dashboard statistics",
    });
  }
};

// ======================================
// 2. GET PENDING INTERVIEWERS
// ======================================

const getPendingInterviewers = async (req, res) => {
  try {
    const profiles = await InterviewerProfile.find({
      approvalStatus: "pending",
    })
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Pending interviewer profiles retrieved successfully",
      count: profiles.length,
      profiles,
    });
  } catch (error) {
    console.error("Get pending interviewers error:", error);
    return res.status(500).json({
      message: "Unable to retrieve pending interviewer profiles",
    });
  }
};

// ======================================
// 3. APPROVE INTERVIEWER
// ======================================

const approveInterviewer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interviewer profile ID",
      });
    }

    const profile = await InterviewerProfile.findOneAndUpdate(
      { _id: id, approvalStatus: "pending" },
      { approvalStatus: "approved" },
      { new: true, runValidators: true }
    ).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({
        message: "Pending interviewer profile not found",
      });
    }

    return res.status(200).json({
      message: "Interviewer approved successfully",
      profile,
    });
  } catch (error) {
    console.error("Approve interviewer error:", error);
    return res.status(500).json({
      message: "Unable to approve interviewer",
    });
  }
};

// ======================================
// 4. REJECT INTERVIEWER
// ======================================

const rejectInterviewer = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid interviewer profile ID",
      });
    }

    const profile = await InterviewerProfile.findOneAndUpdate(
      { _id: id, approvalStatus: "pending" },
      { approvalStatus: "rejected" },
      { new: true, runValidators: true }
    ).populate("user", "name email role");

    if (!profile) {
      return res.status(404).json({
        message: "Pending interviewer profile not found",
      });
    }

    return res.status(200).json({
      message: "Interviewer rejected successfully",
      profile,
    });
  } catch (error) {
    console.error("Reject interviewer error:", error);
    return res.status(500).json({
      message: "Unable to reject interviewer",
    });
  }
};

// ======================================
// 5. GET ALL CANDIDATES
// ======================================

const getAllCandidates = async (req, res) => {
  try {
    const candidates = await User.find({ role: "candidate" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Candidates retrieved successfully",
      count: candidates.length,
      candidates,
    });
  } catch (error) {
    console.error("Get candidates error:", error);
    return res.status(500).json({
      message: "Unable to retrieve candidates",
    });
  }
};

// ======================================
// 6. ACTIVATE / DEACTIVATE CANDIDATE
// ======================================

const updateCandidateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid candidate ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false",
      });
    }

    const candidate = await User.findOneAndUpdate(
      { _id: id, role: "candidate" },
      { isActive },
      { new: true, runValidators: true }
    ).select("-password");

    if (!candidate) {
      return res.status(404).json({
        message: "Candidate not found",
      });
    }

    return res.status(200).json({
      message: `Candidate account ${
        isActive ? "activated" : "deactivated"
      } successfully`,
      candidate,
    });
  } catch (error) {
    console.error("Update candidate status error:", error);
    return res.status(500).json({
      message: "Unable to update candidate status",
    });
  }
};

// ======================================
// 7. GET ALL INTERVIEWERS
// ======================================

const getAllInterviewers = async (req, res) => {
  try {
    const interviewers = await InterviewerProfile.find()
      .populate("user", "name email role isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Interviewers retrieved successfully",
      count: interviewers.length,
      interviewers,
    });
  } catch (error) {
    console.error("Get all interviewers error:", error);
    return res.status(500).json({
      message: "Unable to retrieve interviewers",
    });
  }
};

// ======================================
// 8. GET ALL BOOKINGS
// ======================================

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("candidate", "name email")
      .populate("interviewer", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Bookings retrieved successfully",
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get all bookings error:", error);
    return res.status(500).json({
      message: "Unable to retrieve bookings",
    });
  }
};

// ======================================
// 9. GET ADMIN REPORTS
// ======================================

const getAdminReports = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCandidates,
      totalInterviewers,
      totalAdmins,
      activeUsers,
      inactiveUsers,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      rejectedBookings,
      cancelledBookings,
      completedBookings,
      totalFeedback,
      feedbackAverages,
      recentBookings,
      recentFeedback,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "candidate" }),
      User.countDocuments({ role: "interviewer" }),
      User.countDocuments({ role: "admin" }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Booking.countDocuments({ status: "confirmed" }),
      Booking.countDocuments({ status: "rejected" }),
      Booking.countDocuments({ status: "cancelled" }),
      Booking.countDocuments({ status: "completed" }),
      Feedback.countDocuments(),
      Feedback.aggregate([
        {
          $group: {
            _id: null,
            averageOverallRating: { $avg: "$overallRating" },
            averageTechnicalRating: { $avg: "$technicalRating" },
            averageProblemSolvingRating: {
              $avg: "$problemSolvingRating",
            },
          },
        },
      ]),
      Booking.find()
        .populate("candidate", "name email")
        .populate("interviewer", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
      Feedback.find()
        .populate("candidate", "name email")
        .populate("interviewer", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const averages = feedbackAverages[0] || {
      averageOverallRating: 0,
      averageTechnicalRating: 0,
      averageProblemSolvingRating: 0,
    };

    return res.status(200).json({
      message: "Admin reports retrieved successfully",
      reports: {
        users: {
          total: totalUsers,
          candidates: totalCandidates,
          interviewers: totalInterviewers,
          admins: totalAdmins,
          active: activeUsers,
          inactive: inactiveUsers,
        },
        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          confirmed: confirmedBookings,
          rejected: rejectedBookings,
          cancelled: cancelledBookings,
          completed: completedBookings,
        },
        feedback: {
          total: totalFeedback,
          averageOverallRating: Number(
            (averages.averageOverallRating || 0).toFixed(2)
          ),
          averageTechnicalRating: Number(
            (averages.averageTechnicalRating || 0).toFixed(2)
          ),
          averageProblemSolvingRating: Number(
            (averages.averageProblemSolvingRating || 0).toFixed(2)
          ),
        },
        recentBookings,
        recentFeedback,
      },
    });
  } catch (error) {
    console.error("Admin reports error:", error);
    return res.status(500).json({
      message: "Unable to retrieve admin reports",
    });
  }
};

// ======================================
// EXPORT ALL ADMIN CONTROLLERS
// ======================================

module.exports = {
  getDashboardStats,
  getPendingInterviewers,
  approveInterviewer,
  rejectInterviewer,
  getAllCandidates,
  updateCandidateStatus,
  getAllInterviewers,
  getAllBookings,
  getAdminReports,
};
