
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  RefreshCw,
  CalendarCheck,
  CheckCircle,
  Loader2,
} from "lucide-react";

import { apiRequest } from "../services/api";

interface Booking {
  _id: string;
  candidate?: {
    name?: string;
    email?: string;
  };
  scheduledAt: string;
  startTime: string;
  endTime: string;
  status: string;
}

function UpcomingInterviews() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [completingId, setCompletingId] = useState("");

  const getInterviewEndTime = (booking: Booking) => {
    const date = new Date(booking.scheduledAt);
    const [hours, minutes] = booking.endTime.split(":").map(Number);

    date.setHours(hours, minutes, 0, 0);
    return date;
  };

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
        "/interviewer-bookings",
        "GET",
        undefined,
        token
      );

      const allBookings: Booking[] = result.bookings || [];

      const confirmed = allBookings
        .filter((booking) => booking.status === "confirmed")
        .sort(
          (a, b) =>
            new Date(a.scheduledAt).getTime() -
            new Date(b.scheduledAt).getTime()
        );

      setBookings(confirmed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load upcoming interviews"
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleComplete = async (bookingId: string) => {
    try {
      setCompletingId(bookingId);
      setError("");
      setSuccess("");

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const result = await apiRequest(
        `/interviewer-bookings/${bookingId}/status`,
        "PUT",
        { status: "completed" },
        token
      );

      setBookings((previous) =>
        previous.filter((booking) => booking._id !== bookingId)
      );

      setSuccess(
        result.message || "Interview marked as completed successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete interview"
      );
    } finally {
      setCompletingId("");
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="min-h-screen bg-[#080B18] text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => navigate("/interviewer/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold">
              Upcoming Interviews
            </h1>
            <p className="text-gray-400 mt-2">
              Manage your confirmed interviews and mark finished sessions as completed.
            </p>
          </div>

          <button
            onClick={fetchBookings}
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-2 rounded-lg"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <div className="bg-[#11182D] border border-white/10 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-500/10 p-3 rounded-xl">
              <CalendarCheck size={28} className="text-indigo-400" />
            </div>

            <div>
              <p className="text-gray-400 text-sm">
                Confirmed Interviews
              </p>
              <h2 className="text-3xl font-bold mt-1">
                {loading ? "..." : bookings.length}
              </h2>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl mb-6">
            {success}
            <button
              onClick={() => navigate("/interviewer/feedback")}
              className="block mt-2 underline"
            >
              Go to Feedback
            </button>
          </div>
        )}

        {loading ? (
          <p className="text-gray-400">Loading interviews...</p>
        ) : bookings.length === 0 ? (
          <div className="bg-[#11182D] border border-white/10 rounded-2xl p-10 text-center">
            <CalendarDays size={42} className="mx-auto text-gray-500 mb-4" />
            <h3 className="text-lg font-semibold">
              No Confirmed Interviews
            </h3>
            <p className="text-gray-400 text-sm mt-2">
              Your confirmed interviews will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const interviewFinished =
                getInterviewEndTime(booking) <= new Date();

              return (
                <div
                  key={booking._id}
                  className="bg-[#11182D] border border-white/10 rounded-2xl p-6"
                >
                  <div className="flex flex-col md:flex-row md:justify-between gap-5">
                    <div>
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <UserRound size={19} className="text-indigo-400" />
                        {booking.candidate?.name || "Candidate"}
                      </h3>

                      <p className="text-gray-400 text-sm mt-2">
                        {booking.candidate?.email || "Email unavailable"}
                      </p>

                      <div className="flex flex-wrap gap-5 mt-5 text-sm text-gray-300">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={16} className="text-indigo-400" />
                          {formatDate(booking.scheduledAt)}
                        </span>

                        <span className="flex items-center gap-2">
                          <Clock size={16} className="text-indigo-400" />
                          {booking.startTime} - {booking.endTime}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-start md:items-end gap-3">
                      <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-xs capitalize">
                        {booking.status}
                      </span>

                      {interviewFinished ? (
                        <button
                          onClick={() => handleComplete(booking._id)}
                          disabled={completingId === booking._id}
                          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium"
                        >
                          {completingId === booking._id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <CheckCircle size={17} />
                          )}
                          Mark as Completed
                        </button>
                      ) : (
                        <span className="text-xs text-gray-500">
                          Available after interview time
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default UpcomingInterviews;
