
const express = require("express");
const router = express.Router();

const {
  addAvailability,
  getMyAvailability,
  deleteAvailability,
} = require("../controllers/availabilityController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All availability routes require interviewer login
router.use(protect, authorizeRoles("interviewer"));

router.post("/", addAvailability);
router.get("/", getMyAvailability);
router.delete("/:slotId", deleteAvailability);

module.exports = router;