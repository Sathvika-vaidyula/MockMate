
const express = require("express");
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} = require("../controllers/bookingController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// All booking routes require candidate authentication
router.use(protect, authorizeRoles("candidate"));

// Book an interview
router.post("/", createBooking);

// View all candidate bookings
router.get("/my-bookings", getMyBookings);

// View one specific booking
router.get("/:bookingId", getBookingById);

// Cancel a booking
router.put("/:bookingId/cancel", cancelBooking);

module.exports = router;
