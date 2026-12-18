
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  CalendarDays,
  ClipboardList,
  MessageSquare,
  LogOut,
  Clock,
  CheckCircle,
  Users,
  CalendarCheck,
  History,
  RefreshCw,
} from "lucide-react";

import { apiRequest } from "../services/api";

interface Booking {
  _id: string;
  status: string;
  scheduledAt?: string;
  startTime?: string;
  endTime?: string;
  createdAt?: string;
  candidate?: {
    name?: string;
    email?: string;
  };
}

function InterviewerDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState<any>({});
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [approvalStatus, setApprovalStatus] = useState("Loading");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("mockmateToken");

  useEffect(() => {
    try {
      const userData = sessionStorage.getItem("mockmateUser");
      setUser(userData ? JSON.parse(userData) : {});
    } catch {
      setUser({});
    }
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/login");
        return;
      }

      const [bookingResult, profileResult] = await Promise.all([
        apiRequest(
          "/interviewer-bookings",
          "GET",
          undefined,
          token
        ),
        apiRequest(
          "/interviewers/profile",
          "GET",
          undefined,
          token
        ),
      ]);

      const bookingData = Array.isArray(bookingResult)
        ? bookingResult
        : bookingResult.bookings || bookingResult.data || [];

      setBookings(bookingData);

      setApprovalStatus(
        profileResult.profile?.approvalStatus || "pending"
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard information"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token, navigate]);

  const getInterviewEndTime = (booking: Booking) => {
    const date = new Date(booking.scheduledAt || "");
    const [hours, minutes] = (booking.endTime || "00:00")
      .split(":")
      .map(Number);

    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const now = new Date();

  const totalInterviews = bookings.length;

  const pendingRequests = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const upcomingInterviews = bookings.filter(
    (booking) =>
      booking.status === "confirmed" &&
      getInterviewEndTime(booking) >= now
  ).length;

  const completedInterviews = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  const stats = [
    {
      title: "Total Interviews",
      value: totalInterviews,
      icon: Users,
    },
    {
      title: "Pending Requests",
      value: pendingRequests,
      icon: Clock,
    },
    {
      title: "Upcoming Interviews",
      value: upcomingInterviews,
      icon: CalendarCheck,
    },
    {
      title: "Completed Interviews",
      value: completedInterviews,
      icon: CheckCircle,
    },
  ];

  const menuItems = [
    {
      name: "Overview",
      icon: LayoutDashboard,
      path: "/interviewer/dashboard",
    },
    {
      name: "My Profile",
      icon: UserRound,
      path: "/interviewer/profile",
    },
    {
      name: "Availability",
      icon: CalendarDays,
      path: "/interviewer/availability",
    },
    {
      name: "Booking Requests",
      icon: ClipboardList,
      path: "/interviewer/bookings",
    },
    {
      name: "Upcoming Interviews",
      icon: CalendarCheck,
      path: "/interviewer/upcoming",
    },
    {
      name: "Completed Interviews",
      icon: History,
      path: "/interviewer/completed",
    },
    {
      name: "Feedback",
      icon: MessageSquare,
      path: "/interviewer/feedback",
    },
  ];

  const recentBookings = [...bookings].sort(
    (a, b) =>
      new Date(b.createdAt || b.scheduledAt || 0).getTime() -
      new Date(a.createdAt || a.scheduledAt || 0).getTime()
  ).slice(0, 5);

  const handleLogout = () => {
    sessionStorage.removeItem("mockmateToken");
    sessionStorage.removeItem("mockmateUser");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#080B18] text-white flex">

      {/* Sidebar */}
      <aside className="w-64 bg-[#0D1224] border-r border-white/10 p-6 hidden md:flex flex-col">

        <h1 className="text-2xl font-bold text-indigo-400 mb-10">
          MockMate
        </h1>

        <p className="text-xs text-gray-500 uppercase mb-4">
          Workspace
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition ${
                  item.name === "Overview"
                    ? "bg-indigo-600 text-white"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-auto flex items-center gap-3 text-gray-400 hover:text-red-400 px-4 py-3"
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold">
              Welcome back, {user.name || "Interviewer"}!
            </h2>

            <p className="text-gray-400 mt-2">
              Manage your interviews and availability.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="p-3 rounded-xl bg-[#11182D] border border-white/10 hover:border-indigo-500"
              title="Refresh dashboard"
            >
              <RefreshCw
                size={19}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <button
              onClick={() => navigate("/interviewer/profile")}
              className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-lg"
              title="My Profile"
            >
              {user.name?.charAt(0)?.toUpperCase() || "I"}
            </button>
          </div>
        </div>

        {/* Approval Status */}
        <div className="bg-[#11182D] border border-white/10 rounded-xl p-4 mb-8 flex flex-wrap justify-between items-center gap-3">
          <div>
            <p className="font-medium">Interviewer Profile Status</p>
            <p className="text-gray-400 text-sm mt-1">
              Your profile must be approved before candidates can book you.
            </p>
          </div>

          <span className={`capitalize font-semibold ${
            approvalStatus === "approved"
              ? "text-green-400"
              : approvalStatus === "rejected"
              ? "text-red-400"
              : "text-yellow-400"
          }`}>
            {approvalStatus}
          </span>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="bg-[#11182D] border border-white/10 rounded-2xl p-6"
              >
                <div className="flex justify-between items-center">
                  <p className="text-gray-400 text-sm">
                    {stat.title}
                  </p>

                  <Icon className="text-indigo-400" size={22} />
                </div>

                <h3 className="text-3xl font-bold mt-4">
                  {loading ? "..." : stat.value}
                </h3>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* Quick Actions */}
        <h3 className="text-xl font-semibold mb-5">
          Quick Actions
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <button
            onClick={() => navigate("/interviewer/availability")}
            className="text-left bg-[#11182D] border border-white/10 rounded-2xl p-6 hover:border-indigo-500 transition"
          >
            <CalendarDays className="text-indigo-400 mb-4" size={28} />

            <h4 className="font-semibold text-lg">
              Manage Availability
            </h4>

            <p className="text-gray-400 text-sm mt-2">
              Add time slots when candidates can book interviews with you.
            </p>
          </button>

          <button
            onClick={() => navigate("/interviewer/bookings")}
            className="text-left bg-[#11182D] border border-white/10 rounded-2xl p-6 hover:border-indigo-500 transition"
          >
            <ClipboardList className="text-indigo-400 mb-4" size={28} />

            <h4 className="font-semibold text-lg">
              View Booking Requests
            </h4>

            <p className="text-gray-400 text-sm mt-2">
              Review candidate requests and manage your interviews.
            </p>
          </button>

        </div>

        {/* Recent Activity */}
        <div className="mt-10 bg-[#11182D] border border-white/10 rounded-2xl p-6">

          <h3 className="text-xl font-semibold mb-5">
            Recent Activity
          </h3>

          {loading ? (
            <p className="text-gray-400 text-sm">
              Loading recent activity...
            </p>
          ) : recentBookings.length === 0 ? (
            <p className="text-gray-400 text-sm">
              No interview activity yet.
            </p>
          ) : (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b border-white/10 pb-4 last:border-0"
                >
                  <div>
                    <p className="font-medium">
                      {booking.candidate?.name || "Candidate"}
                    </p>

                    <p className="text-gray-400 text-sm">
                      {booking.scheduledAt
                        ? new Date(booking.scheduledAt).toLocaleDateString("en-IN")
                        : "Date unavailable"}
                      {" · "}
                      {booking.startTime || ""}
                      {booking.endTime ? ` - ${booking.endTime}` : ""}
                    </p>
                  </div>

                  <span className="text-sm text-indigo-400 capitalize">
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}

export default InterviewerDashboard;
