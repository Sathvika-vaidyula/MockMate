
const express = require("express");
const router = express.Router();

const {
  getInterviewerBookings,
  updateBookingStatus,
} = require("../controllers/interviewerBookingController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

router.use(protect, authorizeRoles("interviewer"));

router.get("/", getInterviewerBookings);
router.put("/:bookingId/status", updateBookingStatus);

module.exports = router;