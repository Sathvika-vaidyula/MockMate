
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// Database
const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/authRoutes");
const candidateRoutes = require("./routes/candidateRoutes");
const interviewerRoutes = require("./routes/interviewerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const publicRoutes = require("./routes/publicRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const interviewerBookingRoutes = require("./routes/interviewerBookingRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Base route
app.get("/", (req, res) => {
  res.send("MockMate Backend API is running!");
});

// Public routes - no authentication required
app.use("/api", publicRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/feedback", feedbackRoutes);
// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/interviewer-bookings", interviewerBookingRoutes);
// Candidate routes - candidate authentication required
app.use("/api/candidates", candidateRoutes);

// Interviewer routes - interviewer authentication required
app.use("/api/interviewers", interviewerRoutes);

// Admin routes - admin authentication required
app.use("/api/admin", adminRoutes);
app.use("/api/availability", availabilityRoutes);
// Server configuration
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`MockMate server running on http://localhost:${PORT}`);
  });
};

startServer();
