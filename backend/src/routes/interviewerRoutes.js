
const express = require("express");
const router = express.Router();

const {
  createInterviewerProfile,
  getInterviewerProfile,
  updateInterviewerProfile,
} = require("../controllers/interviewerController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All routes require interviewer authentication
router.use(protect, authorizeRoles("interviewer"));

router.post("/profile", createInterviewerProfile);
router.get("/profile", getInterviewerProfile);
router.put("/profile", updateInterviewerProfile);

module.exports = router;
