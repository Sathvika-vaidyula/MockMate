
const express = require("express");
const router = express.Router();

const {
  submitFeedback,
  getInterviewerFeedback,
  getCandidateFeedback,
} = require("../controllers/feedbackController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// Interviewer submits feedback
router.post(
  "/",
  protect,
  authorizeRoles("interviewer"),
  submitFeedback
);

// Interviewer views feedback they submitted
router.get(
  "/",
  protect,
  authorizeRoles("interviewer"),
  getInterviewerFeedback
);

// Candidate views feedback for their own completed booking
router.get(
  "/candidate/:bookingId",
  protect,
  authorizeRoles("candidate"),
  getCandidateFeedback
);

module.exports = router;
