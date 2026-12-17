
const express = require("express");
const router = express.Router();

// Controllers
const {
  registerUser,
  loginUser,
  loginAdmin,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} = require("../controllers/authController");

// Middleware
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

// ======================================
// PUBLIC AUTHENTICATION ROUTES
// ======================================

// Candidate and interviewer registration
router.post("/register", registerUser);

// Candidate and interviewer login
router.post("/login", loginUser);

// Admin login
router.post("/admin/login", loginAdmin);

// ======================================
// PROTECTED AUTHENTICATION ROUTES
// ======================================

// Any authenticated user
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "You are authorized!",
    user: req.user,
  });
});

// Candidate-only route
router.get(
  "/candidate-only",
  protect,
  authorizeRoles("candidate"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome Candidate!",
      user: req.user,
    });
  }
);

// Interviewer-only route
router.get(
  "/interviewer-only",
  protect,
  authorizeRoles("interviewer"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome Interviewer!",
      user: req.user,
    });
  }
);

// Admin-only route
router.get(
  "/admin-only",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome Admin!",
      user: req.user,
    });
  }
);

// ======================================
// ADMIN ACCOUNT SETTINGS
// ======================================

// Get logged-in Admin profile
router.get(
  "/admin/profile",
  protect,
  authorizeRoles("admin"),
  getAdminProfile
);

// Update logged-in Admin profile
router.put(
  "/admin/profile",
  protect,
  authorizeRoles("admin"),
  updateAdminProfile
);

// Change logged-in Admin password
router.put(
  "/admin/change-password",
  protect,
  authorizeRoles("admin"),
  changeAdminPassword
);

module.exports = router;
