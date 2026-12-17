
const Booking = require("../models/Booking");
const InterviewerProfile = require("../models/InterviewerProfile");

const getInterviewerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ interviewer: req.user.id })
      .populate("candidate", "name email")
      .sort({ scheduledAt: 1 });

    res.status(200).json({
      message: "Interviewer bookings retrieved successfully",
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get interviewer bookings error:", error);
    res.status(500).json({
      message: "Server error while retrieving bookings",
    });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { bookingId } = req.params;

    if (!["confirmed", "rejected", "completed"].includes(status)) {
      return res.status(400).json({
        message: "Invalid booking status",
      });
    }

    // Confirm/reject only pending bookings.
    // Complete only confirmed bookings.
    const requiredCurrentStatus =
      status === "completed" ? "confirmed" : "pending";

    const booking = await Booking.findOne({
      _id: bookingId,
      interviewer: req.user.id,
      status: requiredCurrentStatus,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or cannot be updated",
      });
    }

    booking.status = status;
    await booking.save();

    // If rejected, release the interviewer's availability slot.
    if (status === "rejected") {
      const profile = await InterviewerProfile.findOne({
        user: req.user.id,
      });

      if (profile) {
        const slot = profile.availability.find(
          (item) =>
            item.date.getTime() === booking.scheduledAt.getTime() &&
            item.startTime === booking.startTime &&
            item.endTime === booking.endTime
        );

        if (slot) {
          slot.isBooked = false;
          await profile.save();
        }
      }
    }

    res.status(200).json({
      message: `Booking ${status} successfully`,
      booking,
    });
  } catch (error) {
    console.error("Update booking status error:", error);
    res.status(500).json({
      message: "Server error while updating booking",
    });
  }
};

module.exports = {
  getInterviewerBookings,
  updateBookingStatus,
};
