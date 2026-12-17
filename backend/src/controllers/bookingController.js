
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const InterviewerProfile = require("../models/InterviewerProfile");

// Helper: combine stored date and time into an actual date/time.
const getSlotDateTime = (date, time) => {
  const slotDate = new Date(date);
  const [hours, minutes] = time.split(":").map(Number);

  slotDate.setHours(hours, minutes, 0, 0);
  return slotDate;
};

// Candidate books an interview slot
const createBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { interviewerProfileId, slotId } = req.body;

    if (!interviewerProfileId || !slotId) {
      return res.status(400).json({
        message: "Interviewer profile ID and slot ID are required",
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(interviewerProfileId) ||
      !mongoose.Types.ObjectId.isValid(slotId)
    ) {
      return res.status(400).json({
        message: "Invalid interviewer profile ID or slot ID",
      });
    }

    let createdBooking;

    await session.withTransaction(async () => {
      // Atomically reserve the slot.
      // Do not compare the date with the current time here:
      // the stored date represents midnight, not the interview time.
      const profile = await InterviewerProfile.findOneAndUpdate(
        {
          _id: interviewerProfileId,
          approvalStatus: "approved",
          availability: {
            $elemMatch: {
              _id: slotId,
              isBooked: false,
            },
          },
        },
        {
          $set: {
            "availability.$.isBooked": true,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!profile) {
        throw new Error("SLOT_UNAVAILABLE");
      }

      const slot = profile.availability.id(slotId);

      if (!slot) {
        throw new Error("SLOT_UNAVAILABLE");
      }

      // Validate the actual interview start time, not midnight.
      const interviewStart = getSlotDateTime(
        slot.date,
        slot.startTime
      );

      if (
        Number.isNaN(interviewStart.getTime()) ||
        interviewStart <= new Date()
      ) {
        throw new Error("SLOT_PAST");
      }

      const [booking] = await Booking.create(
        [
          {
            candidate: req.user.id,
            interviewer: profile.user,
            scheduledAt: slot.date,
            startTime: slot.startTime,
            endTime: slot.endTime,
            status: "pending",
          },
        ],
        { session }
      );

      createdBooking = booking;
    });

    return res.status(201).json({
      message:
        "Interview booked successfully. Awaiting interviewer confirmation.",
      booking: createdBooking,
    });
  } catch (error) {
    if (error.message === "SLOT_UNAVAILABLE") {
      return res.status(409).json({
        message: "This slot is unavailable or already booked.",
      });
    }

    if (error.message === "SLOT_PAST") {
      return res.status(400).json({
        message: "This interview slot has already passed.",
      });
    }

    console.error("Create booking error:", error);

    return res.status(500).json({
      message: "Server error while creating booking",
    });
  } finally {
    await session.endSession();
  }
};

// Candidate views all their bookings
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      candidate: req.user.id,
    })
      .populate("interviewer", "name email")
      .sort({ scheduledAt: 1 });

    return res.status(200).json({
      message: "Your bookings retrieved successfully",
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get candidate bookings error:", error);

    return res.status(500).json({
      message: "Server error while retrieving bookings",
    });
  }
};

// Candidate views one specific booking
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      candidate: req.user.id,
    }).populate("interviewer", "name email");

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      message: "Booking details retrieved successfully",
      booking,
    });
  } catch (error) {
    console.error("Get booking details error:", error);

    return res.status(500).json({
      message: "Server error while retrieving booking",
    });
  }
};

// Candidate cancels their booking and releases the availability slot
const cancelBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    let cancelledBooking;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: bookingId,
        candidate: req.user.id,
        status: { $in: ["pending", "confirmed"] },
        scheduledAt: { $gt: new Date() },
      }).session(session);

      if (!booking) {
        throw new Error("BOOKING_NOT_CANCELLABLE");
      }

      const profile = await InterviewerProfile.findOne({
        user: booking.interviewer,
      }).session(session);

      if (profile) {
        const slot = profile.availability.find(
          (item) =>
            item.date.getTime() === booking.scheduledAt.getTime() &&
            item.startTime === booking.startTime &&
            item.endTime === booking.endTime
        );

        if (slot) {
          slot.isBooked = false;
          await profile.save({ session });
        }
      }

      booking.status = "cancelled";
      await booking.save({ session });

      cancelledBooking = booking;
    });

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking: cancelledBooking,
    });
  } catch (error) {
    if (error.message === "BOOKING_NOT_CANCELLABLE") {
      return res.status(400).json({
        message:
          "Booking not found, already cancelled, completed, rejected, or the interview has started.",
      });
    }

    console.error("Cancel booking error:", error);

    return res.status(500).json({
      message: "Server error while cancelling booking",
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};
