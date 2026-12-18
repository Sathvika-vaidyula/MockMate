
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  UserRound,
  RefreshCw,
  CheckCircle,
  Search,
  MessageSquare,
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

function CompletedInterviews() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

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

      const completed = allBookings
        .filter((booking) => booking.status === "completed")
        .sort(
          (a, b) =>
            new Date(b.scheduledAt).getTime() -
            new Date(a.scheduledAt).getTime()
        );

      setBookings(completed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load completed interviews"
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const filteredBookings = useMemo(() => {
    const query = search.toLowerCase();

    return bookings.filter(
      (booking) =>
        (booking.candidate?.name || "").toLowerCase().includes(query) ||
        (booking.candidate?.email || "").toLowerCase().includes(query)
    );
  }, [bookings, search]);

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
              Completed Interviews
            </h1>
            <p className="text-gray-400 mt-2">
              Review your previously completed interview sessions.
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

        {/* Summary */}
        <div className="bg-[#11182D] border border-white/10 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="bg-green-500/10 p-3 rounded-xl">
              <CheckCircle size={28} className="text-green-400" />
            </div>

            <div>
              <p className="text-gray-400 text-sm">
                Total Completed Interviews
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

        {/* Search */}
        <div className="relative mb-8">
          <Search
            className="absolute left-3 top-3 text-gray-500"
            size={18}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate by name or email..."
            className="w-full bg-[#11182D] border border-white/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-indigo-500 text-white"
          />
        </div>

        {/* Interview List */}
        {loading ? (
          <p className="text-gray-400">
            Loading completed interviews...
          </p>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-[#11182D] border border-white/10 rounded-2xl p-10 text-center">
            <CheckCircle
              size={42}
              className="mx-auto text-gray-500 mb-4"
            />
            <h3 className="text-lg font-semibold">
              {bookings.length === 0
                ? "No Completed Interviews"
                : "No Matching Interviews"}
            </h3>
            <p className="text-gray-400 text-sm mt-2">
              {bookings.length === 0
                ? "Your completed interview sessions will appear here."
                : "Try another candidate name or email."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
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
                    <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-xs">
                      <CheckCircle size={14} />
                      Completed
                    </span>

                    <button
                      onClick={() => navigate("/interviewer/feedback")}
                      className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 text-sm"
                    >
                      <MessageSquare size={16} />
                      Submit Feedback
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CompletedInterviews;
