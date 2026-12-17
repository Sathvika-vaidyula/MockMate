
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

// Public Pages
import LandingPage from "./pages/LandingPage";
import Signup from "./pages/Signup";
import Login from "./pages/Login";

// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AdminCandidates from "./pages/AdminCandidates";
import AdminInterviewers from "./pages/AdminInterviewers";
import AdminBookings from "./pages/AdminBookings";
import AdminReports from "./pages/AdminReports";
import AdminSettings from "./pages/AdminSettings";

// Candidate Pages
import CandidateDashboard from "./pages/CandidateDashboard";
import CandidateProfile from "./pages/CandidateProfile";
import FindInterviewers from "./pages/FindInterviewers";
import InterviewerProfile from "./pages/InterviewerProfile";
import MyBookings from "./pages/MyBookings";

// Interviewer Pages
import InterviewerDashboard from "./pages/InterviewerDashboard";
import InterviewerBookings from "./pages/InterviewerBookings";
import InterviewerAvailability from "./pages/InterviewerAvailability";
import InterviewerProfilePage from "./pages/InterviewerProfilePage";
import UpcomingInterviews from "./pages/UpcomingInterviews";
import CompletedInterviews from "./pages/CompletedInterviews";
import InterviewerFeedback from "./pages/InterviewerFeedback";

// ======================================
// REUSABLE PROTECTED ROUTE
// ======================================

function ProtectedRoute({
  allowedRole,
  loginPath,
}: {
  allowedRole: string;
  loginPath: string;
}) {
  const token = sessionStorage.getItem("mockmateToken");
  const userData = sessionStorage.getItem("mockmateUser");

  if (!token || !userData) {
    return <Navigate to={loginPath} replace />;
  }

  try {
    const user = JSON.parse(userData);

    if (user.role !== allowedRole) {
      return <Navigate to={loginPath} replace />;
    }

    return <Outlet />;
  } catch {
    sessionStorage.removeItem("mockmateToken");
    sessionStorage.removeItem("mockmateUser");

    return <Navigate to={loginPath} replace />;
  }
}

// ======================================
// MAIN APP
// ======================================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC PAGES */}

        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        {/* CANDIDATE PROTECTED PAGES */}

        <Route
          element={
            <ProtectedRoute
              allowedRole="candidate"
              loginPath="/login"
            />
          }
        >
          <Route
            path="/candidate/dashboard"
            element={<CandidateDashboard />}
          />

          <Route
            path="/candidate/profile"
            element={<CandidateProfile />}
          />

          <Route
            path="/candidate/bookings"
            element={<MyBookings />}
          />

          <Route
            path="/interviewers"
            element={<FindInterviewers />}
          />

          <Route
            path="/interviewers/:id"
            element={<InterviewerProfile />}
          />
        </Route>

        {/* INTERVIEWER PROTECTED PAGES */}

        <Route
          element={
            <ProtectedRoute
              allowedRole="interviewer"
              loginPath="/login"
            />
          }
        >
          <Route
            path="/interviewer/dashboard"
            element={<InterviewerDashboard />}
          />

          <Route
            path="/interviewer/profile"
            element={<InterviewerProfilePage />}
          />

          <Route
            path="/interviewer/availability"
            element={<InterviewerAvailability />}
          />

          <Route
            path="/interviewer/bookings"
            element={<InterviewerBookings />}
          />

          <Route
            path="/interviewer/upcoming"
            element={<UpcomingInterviews />}
          />

          <Route
            path="/interviewer/completed"
            element={<CompletedInterviews />}
          />

          <Route
            path="/interviewer/feedback"
            element={<InterviewerFeedback />}
          />
        </Route>

        {/* ADMIN LOGIN */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* ADMIN PROTECTED PAGES */}

        <Route
          element={
            <ProtectedRoute
              allowedRole="admin"
              loginPath="/admin/login"
            />
          }
        >
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/candidates"
            element={<AdminCandidates />}
          />

          <Route
            path="/admin/interviewers"
            element={<AdminInterviewers />}
          />

          <Route
            path="/admin/bookings"
            element={<AdminBookings />}
          />

          <Route
            path="/admin/reports"
            element={<AdminReports />}
          />

          <Route
            path="/admin/settings"
            element={<AdminSettings />}
          />
        </Route>

        {/* UNKNOWN ROUTES */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
