
const express = require("express");
const router = express.Router();

const {
  getApprovedInterviewers,
  getInterviewerById,
} = require("../controllers/publicController");

// Browse approved interviewers
router.get("/interviewers", getApprovedInterviewers);

// View one approved interviewer
router.get("/interviewers/:id", (req, res, next) => {
  // Allow /interviewers/profile to reach interviewerRoutes
  if (req.params.id === "profile") {
    return next("route");
  }

  return getInterviewerById(req, res, next);
});

module.exports = router;
