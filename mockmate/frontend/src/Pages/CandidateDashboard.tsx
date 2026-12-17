
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Video,
  CalendarDays,
  Clock,
  CheckCircle2,
  Search,
  User,
  LogOut,
  LayoutDashboard,
  Users,
  ArrowRight,
  MessageSquareText,
} from "lucide-react";
import { apiRequest } from "../services/api";

type Booking = {
  _id?: string;
  id?: string;
  status?: string;
  scheduledAt?: string;
  startTime?: string;
  endTime?: string;
  interviewer?: {
    name?: string;
  };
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
  };
};

function CandidateDashboard() {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("Candidate");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedFeedbackId, setSelectedFeedbackId] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  useEffect(() => {
    const storedUser = sessionStorage.getItem("mockmateUser");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setUserName(user.name || "Candidate");
      } catch {
        sessionStorage.removeItem("mockmateToken");
        sessionStorage.removeItem("mockmateUser");
        navigate("/login");
        return;
      }
    }

    const fetchBookings = async () => {
      try {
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

        const bookingList = Array.isArray(result)
          ? result
          : result.bookings || result.data || [];

        setBookings(bookingList);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your bookings."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);

  const upcomingCount = bookings.filter((booking) =>
    ["pending", "confirmed"].includes(
      booking.status?.toLowerCase() || ""
    )
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status?.toLowerCase() === "completed"
  ).length;

  const handleViewFeedback = async (bookingId: string) => {
    if (selectedFeedbackId === bookingId) {
      setSelectedFeedbackId("");
      return;
    }

    setSelectedFeedbackId(bookingId);
    setFeedback(null);
    setFeedbackError("");

    try {
      setFeedbackLoading(true);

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

      setFeedback(result.feedback);
    } catch (err) {
      setFeedbackError(
        err instanceof Error
          ? err.message
          : "Unable to load feedback."
      );
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("mockmateToken");
    sessionStorage.removeItem("mockmateUser");
    navigate("/login");
  };

  const formatBookingDate = (booking: Booking) => {
    if (!booking.scheduledAt) return "Date unavailable";

    return new Date(booking.scheduledAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#080B18] text-white flex">
      <aside className="hidden md:flex w-64 bg-[#111629] border-r border-white/10 p-6 flex-col">
        <div className="flex items-center gap-3 mb-12">
          <Video className="text-violet-400" size={30} />
          <h1 className="text-2xl font-bold">MockMate</h1>
        </div>

        <nav className="space-y-3 flex-1">
          <button className="w-full flex items-center gap-3 p-3 rounded-xl bg-violet-600 text-white">
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            onClick={() => navigate("/interviewers")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <Users size={20} />
            Find Interviewers
          </button>

          <button
            onClick={() => navigate("/candidate/bookings")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <CalendarDays size={20} />
            My Bookings
          </button>

          <button
            onClick={() => navigate("/candidate/profile")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white"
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

      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-gray-400 text-sm">
              Candidate Dashboard
            </p>

            <h2 className="text-3xl font-bold mt-2">
              Welcome back, {userName}!
            </h2>

            <p className="text-gray-400 mt-2">
              Continue your interview preparation journey.
            </p>
          </div>

          <button
            onClick={() => navigate("/interviewers")}
            className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 px-5 py-3 rounded-xl font-semibold transition"
          >
            <Search size={18} />
            Find an Interviewer
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
          <div className="bg-[#111629] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <p className="text-gray-400">Total Bookings</p>
              <CalendarDays className="text-violet-400" />
            </div>
            <h3 className="text-3xl font-bold mt-5">
              {loading ? "..." : bookings.length}
            </h3>
          </div>

          <div className="bg-[#111629] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <p className="text-gray-400">Upcoming Interviews</p>
              <Clock className="text-blue-400" />
            </div>
            <h3 className="text-3xl font-bold mt-5">
              {loading ? "..." : upcomingCount}
            </h3>
          </div>

          <div className="bg-[#111629] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <p className="text-gray-400">Completed Interviews</p>
              <CheckCircle2 className="text-green-400" />
            </div>
            <h3 className="text-3xl font-bold mt-5">
              {loading ? "..." : completedCount}
            </h3>
          </div>
        </div>

        <div className="bg-gradient-to-r from-violet-700/30 to-indigo-700/20 border border-violet-500/20 rounded-2xl p-7 mb-10">
          <h3 className="text-xl font-bold">
            Ready for your next interview?
          </h3>

          <p className="text-gray-300 mt-2">
            Connect with experienced professionals and practice
            real-world interview questions.
          </p>

          <button
            onClick={() => navigate("/interviewers")}
            className="mt-5 flex items-center gap-2 text-violet-300 font-semibold hover:text-white"
          >
            Explore Interviewers
            <ArrowRight size={18} />
          </button>
        </div>

        <section>
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xl font-bold">
              My Recent Bookings
            </h3>
          </div>

          {loading ? (
            <p className="text-gray-400">Loading your bookings...</p>
          ) : error ? (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400">
              {error}
            </div>
          ) : bookings.length === 0 ? (
            <div className="bg-[#111629] border border-white/10 rounded-2xl p-10 text-center">
              <CalendarDays
                size={40}
                className="mx-auto text-gray-500 mb-4"
              />

              <h4 className="text-lg font-semibold">
                No bookings yet
              </h4>

              <p className="text-gray-400 mt-2">
                Your interview bookings will appear here.
              </p>

              <button
                onClick={() => navigate("/interviewers")}
                className="mt-5 bg-violet-600 hover:bg-violet-500 px-5 py-3 rounded-xl"
              >
                Find Interviewers
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.slice(0, 5).map((booking, index) => {
                const bookingId = booking._id || booking.id || "";

                return (
                  <div
                    key={bookingId || index}
                    className="bg-[#111629] border border-white/10 rounded-xl p-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          Interview Session
                        </p>

                        <p className="text-gray-400 text-sm mt-1">
                          {formatBookingDate(booking)}
                          {booking.startTime
                            ? ` · ${booking.startTime} - ${booking.endTime || ""}`
                            : ""}
                        </p>

                        {booking.interviewer?.name && (
                          <p className="text-gray-400 text-sm mt-1">
                            Interviewer: {booking.interviewer.name}
                          </p>
                        )}
                      </div>

                      <span className="capitalize text-sm px-3 py-2 rounded-lg bg-violet-500/10 text-violet-300 w-fit">
                        {booking.status || "Pending"}
                      </span>
                    </div>

                    {booking.status?.toLowerCase() === "completed" && bookingId && (
                      <div className="mt-4 border-t border-white/10 pt-4">
                        <button
                          onClick={() => handleViewFeedback(bookingId)}
                          className="flex items-center gap-2 rounded-lg bg-violet-600/15 px-4 py-2 text-sm font-semibold text-violet-300 hover:bg-violet-600 hover:text-white"
                        >
                          <MessageSquareText size={17} />
                          {selectedFeedbackId === bookingId
                            ? "Hide Feedback"
                            : "View Feedback"}
                        </button>

                        {selectedFeedbackId === bookingId && (
                          <div className="mt-4 rounded-xl bg-[#080B18] border border-white/10 p-5">
                            {feedbackLoading ? (
                              <p className="text-gray-400">
                                Loading feedback...
                              </p>
                            ) : feedbackError ? (
                              <p className="text-yellow-400 text-sm">
                                {feedbackError}
                              </p>
                            ) : feedback ? (
                              <div className="space-y-4">
                                <h4 className="font-bold text-lg">
                                  Interview Feedback
                                </h4>

                                <p className="text-sm text-gray-400">
                                  From {feedback.interviewer?.name || "Your interviewer"}
                                </p>

                                <div className="grid gap-3 sm:grid-cols-3">
                                  <p>Overall: ⭐ {feedback.overallRating}/5</p>
                                  <p>Technical: ⭐ {feedback.technicalRating}/5</p>
                                  <p>Problem Solving: ⭐ {feedback.problemSolvingRating}/5</p>
                                </div>

                                <div>
                                  <h5 className="font-semibold text-green-400">
                                    Strengths
                                  </h5>
                                  <p className="text-sm text-gray-300 mt-1 whitespace-pre-wrap">
                                    {feedback.strengths}
                                  </p>
                                </div>

                                <div>
                                  <h5 className="font-semibold text-yellow-400">
                                    Areas for Improvement
                                  </h5>
                                  <p className="text-sm text-gray-300 mt-1 whitespace-pre-wrap">
                                    {feedback.areasForImprovement}
                                  </p>
                                </div>

                                {feedback.comments && (
                                  <div>
                                    <h5 className="font-semibold text-violet-300">
                                      Additional Comments
                                    </h5>
                                    <p className="text-sm text-gray-300 mt-1 whitespace-pre-wrap">
                                      {feedback.comments}
                                    </p>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <p className="text-gray-400 text-sm">
                                Feedback has not been submitted yet.
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default CandidateDashboard;
