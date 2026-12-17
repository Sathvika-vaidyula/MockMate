
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Video,
  CalendarDays,
  Clock,
  User,
  LogOut,
  LayoutDashboard,
  Search,
  XCircle,
  RefreshCw,
  MessageSquareText,
  Star,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";

import { apiRequest } from "../services/api";

type Booking = {
  _id: string;
  interviewer?: {
    _id?: string;
    name?: string;
    email?: string;
  };
  scheduledAt?: string;
  startTime?: string;
  endTime?: string;
  status: string;
};

type Feedback = {
  overallRating: number;
  technicalRating: number;
  problemSolvingRating: number;
  strengths: string;
  areasForImprovement: string;
  comments?: string;
  interviewer?: {
    name?: string;
    email?: string;
  };
};

function MyBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const [expandedFeedbackId, setExpandedFeedbackId] = useState("");
  const [feedbackByBooking, setFeedbackByBooking] = useState<
    Record<string, Feedback | null>
  >({});
  const [feedbackLoadingId, setFeedbackLoadingId] = useState("");
  const [feedbackErrors, setFeedbackErrors] = useState<
    Record<string, string>
  >({});

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const result = await apiRequest(
        "/bookings/my-bookings",
        "GET",
        undefined,
        token
      );

      setBookings(result.bookings || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancel = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this interview?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError("");
      setMessage("");

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const result = await apiRequest(
        `/bookings/${bookingId}/cancel`,
        "PUT",
        {},
        token
      );

      setMessage(result.message || "Booking cancelled successfully.");
      await fetchBookings();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to cancel booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleViewFeedback = async (bookingId: string) => {
    if (expandedFeedbackId === bookingId) {
      setExpandedFeedbackId("");
      return;
    }

    setExpandedFeedbackId(bookingId);

    if (feedbackByBooking[bookingId] !== undefined) {
      return;
    }

    try {
      setFeedbackLoadingId(bookingId);

      setFeedbackErrors((previous) => ({
        ...previous,
        [bookingId]: "",
      }));

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const result = await apiRequest(
        `/feedback/candidate/${bookingId}`,
        "GET",
        undefined,
        token
      );

      setFeedbackByBooking((previous) => ({
        ...previous,
        [bookingId]: result.feedback,
      }));
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unable to load feedback.";

      setFeedbackErrors((previous) => ({
        ...previous,
        [bookingId]: errorMessage,
      }));

      if (errorMessage.toLowerCase().includes("not been submitted")) {
        setFeedbackByBooking((previous) => ({
          ...previous,
          [bookingId]: null,
        }));
      }
    } finally {
      setFeedbackLoadingId("");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("mockmateToken");
    sessionStorage.removeItem("mockmateUser");
    navigate("/login");
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return "bg-green-500/10 text-green-400 border-green-500/20";
      case "pending":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
      case "completed":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "cancelled":
      case "rejected":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/20";
    }
  };

  const canCancel = (booking: Booking) => {
    if (!["pending", "confirmed"].includes(booking.status.toLowerCase())) {
      return false;
    }

    if (!booking.scheduledAt) return false;

    const interviewDate = new Date(booking.scheduledAt);
    const [hours, minutes] = (booking.startTime || "00:00")
      .split(":")
      .map(Number);

    interviewDate.setHours(hours, minutes, 0, 0);

    return interviewDate.getTime() > Date.now();
  };

  const formatDate = (date?: string) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const renderRating = (label: string, rating: number) => (
    <div className="flex items-center justify-between gap-4">
      <span className="text-gray-400 text-sm">{label}</span>
      <span className="flex items-center gap-1 text-yellow-400 font-semibold">
        <Star size={15} fill="currentColor" />
        {rating}/5
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080B18] text-white flex">
      <aside className="hidden md:flex w-64 bg-[#111629] border-r border-white/10 p-6 flex-col">
        <div className="flex items-center gap-3 mb-12">
          <Video size={30} className="text-violet-400" />
          <h1 className="text-2xl font-bold">MockMate</h1>
        </div>

        <nav className="space-y-3 flex-1">
          <button
            onClick={() => navigate("/candidate/dashboard")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            onClick={() => navigate("/interviewers")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <Search size={20} />
            Find Interviewers
          </button>

          <button className="w-full flex items-center gap-3 p-3 rounded-xl bg-violet-600">
            <CalendarDays size={20} />
            My Bookings
          </button>

          <button
            onClick={() => navigate("/candidate/profile")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <User size={20} />
            My Profile
          </button>
        </nav>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 p-3 text-gray-400 hover:text-red-400"
        >
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      <main className="flex-1 p-6 md:p-10">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <p className="text-violet-400 text-sm font-semibold">
              CANDIDATE
            </p>
            <h2 className="text-3xl font-bold mt-2">My Bookings</h2>
            <p className="text-gray-400 mt-2">
              Track your sessions and review interviewer feedback.
            </p>
          </div>

          <button
            onClick={fetchBookings}
            disabled={loading}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-4 py-3 rounded-xl"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {message && (
          <div className="mb-5 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total", value: bookings.length },
            {
              label: "Pending",
              value: bookings.filter((b) => b.status === "pending").length,
            },
            {
              label: "Confirmed",
              value: bookings.filter((b) => b.status === "confirmed").length,
            },
            {
              label: "Completed",
              value: bookings.filter((b) => b.status === "completed").length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#111629] border border-white/10 rounded-xl p-5"
            >
              <p className="text-gray-400 text-sm">{item.label}</p>
              <h3 className="text-3xl font-bold mt-2">
                {loading ? "..." : item.value}
              </h3>
            </div>
          ))}
        </div>

        <h3 className="text-xl font-bold mb-5">All Interview Sessions</h3>

        {loading ? (
          <p className="text-gray-400 py-10 text-center">
            Loading your bookings...
          </p>
        ) : bookings.length === 0 ? (
          <div className="bg-[#111629] border border-white/10 rounded-2xl p-12 text-center">
            <CalendarDays
              size={42}
              className="mx-auto text-gray-500 mb-4"
            />
            <h3 className="text-xl font-semibold">No bookings yet</h3>
            <p className="text-gray-400 mt-2">
              Book a mock interview to see your sessions here.
            </p>
            <button
              onClick={() => navigate("/interviewers")}
              className="mt-6 bg-violet-600 hover:bg-violet-500 px-5 py-3 rounded-xl"
            >
              Find Interviewers
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="bg-[#111629] border border-white/10 rounded-2xl p-6"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-11 h-11 rounded-full bg-violet-600/20 flex items-center justify-center">
                        <User className="text-violet-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg">
                          {booking.interviewer?.name || "Interviewer"}
                        </h4>
                        <p className="text-gray-400 text-sm">
                          {booking.interviewer?.email || "Mock Interview Session"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-gray-400 text-sm mt-4">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        {formatDate(booking.scheduledAt)}
                      </span>

                      <span className="flex items-center gap-2">
                        <Clock size={16} />
                        {booking.startTime || "--"} - {booking.endTime || "--"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <span
                      className={`capitalize text-sm px-4 py-2 rounded-lg border text-center ${getStatusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>

                    {canCancel(booking) && (
                      <button
                        onClick={() => handleCancel(booking._id)}
                        disabled={cancellingId === booking._id}
                        className="flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-4 py-2 rounded-lg disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        {cancellingId === booking._id
                          ? "Cancelling..."
                          : "Cancel"}
                      </button>
                    )}
                  </div>
                </div>

                {booking.status.toLowerCase() === "completed" && (
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <button
                      onClick={() => handleViewFeedback(booking._id)}
                      disabled={feedbackLoadingId === booking._id}
                      className="flex items-center gap-2 rounded-lg bg-violet-600/15 px-4 py-2 text-sm font-semibold text-violet-300 hover:bg-violet-600 hover:text-white disabled:opacity-50"
                    >
                      {feedbackLoadingId === booking._id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <MessageSquareText size={17} />
                      )}
                      {expandedFeedbackId === booking._id
                        ? "Hide Feedback"
                        : "View Feedback"}
                      {expandedFeedbackId === booking._id ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </button>

                    {expandedFeedbackId === booking._id && (
                      <div className="mt-4 rounded-xl border border-violet-500/20 bg-[#080B18] p-5">
                        {feedbackLoadingId === booking._id ? (
                          <p className="text-gray-400">
                            Loading feedback...
                          </p>
                        ) : feedbackErrors[booking._id] ? (
                          <p className="text-yellow-400">
                            {feedbackErrors[booking._id]}
                          </p>
                        ) : feedbackByBooking[booking._id] ? (
                          <div className="space-y-5">
                            <div>
                              <h4 className="text-lg font-bold">
                                Interview Feedback
                              </h4>
                              <p className="mt-1 text-sm text-gray-400">
                                From {feedbackByBooking[booking._id]?.interviewer?.name || "Your interviewer"}
                              </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-3">
                              {renderRating(
                                "Overall",
                                feedbackByBooking[booking._id]!.overallRating
                              )}
                              {renderRating(
                                "Technical",
                                feedbackByBooking[booking._id]!.technicalRating
                              )}
                              {renderRating(
                                "Problem Solving",
                                feedbackByBooking[booking._id]!.problemSolvingRating
                              )}
                            </div>

                            <div>
                              <h5 className="font-semibold text-green-400">
                                Strengths
                              </h5>
                              <p className="mt-2 text-sm text-gray-300 whitespace-pre-wrap">
                                {feedbackByBooking[booking._id]!.strengths}
                              </p>
                            </div>

                            <div>
                              <h5 className="font-semibold text-yellow-400">
                                Areas for Improvement
                              </h5>
                              <p className="mt-2 text-sm text-gray-300 whitespace-pre-wrap">
                                {feedbackByBooking[booking._id]!.areasForImprovement}
                              </p>
                            </div>

                            {feedbackByBooking[booking._id]!.comments && (
                              <div>
                                <h5 className="font-semibold text-violet-300">
                                  Additional Comments
                                </h5>
                                <p className="mt-2 text-sm text-gray-300 whitespace-pre-wrap">
                                  {feedbackByBooking[booking._id]!.comments}
                                </p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-gray-400 text-sm">
                            Feedback has not been submitted by the interviewer yet.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyBookings;
