
const express = require("express");
const router = express.Router();

const {
  createCandidateProfile,
  getCandidateProfile,
  updateCandidateProfile,
} = require("../controllers/candidateController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All routes require candidate login
router.use(protect, authorizeRoles("candidate"));

router.post("/profile", createCandidateProfile);
router.get("/profile", getCandidateProfile);
router.put("/profile", updateCandidateProfile);

module.exports = router;
