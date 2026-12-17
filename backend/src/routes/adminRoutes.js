
const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getPendingInterviewers,
  approveInterviewer,
  rejectInterviewer,
  getAllCandidates,
  updateCandidateStatus,
  getAllInterviewers,
  getAllBookings,
  getAdminReports,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All routes require a valid Admin JWT.
router.use(protect, authorizeRoles("admin"));

// Dashboard
router.get("/stats", getDashboardStats);

// Interviewer approval
router.get("/pending-interviewers", getPendingInterviewers);
router.put("/approve-interviewer/:id", approveInterviewer);
router.put("/reject-interviewer/:id", rejectInterviewer);

// Candidate management
router.get("/candidates", getAllCandidates);
router.put("/candidates/:id/status", updateCandidateStatus);

// Interviewer management
router.get("/interviewers", getAllInterviewers);

// Booking management
router.get("/bookings", getAllBookings);

// Admin reports
router.get("/reports", getAdminReports);

module.exports = router;
