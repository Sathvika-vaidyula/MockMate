
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  Users,
  Filter,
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
  status: "pending" | "confirmed" | "rejected" | "completed" | "cancelled";
}

type BookingFilter = "all" | "pending" | "confirmed" | "rejected" | "completed" | "cancelled";

function InterviewerBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<BookingFilter>("all");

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

      setBookings(result.bookings || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load bookings"
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const updateStatus = async (
    bookingId: string,
    status: "confirmed" | "rejected"
  ) => {
    try {
      setUpdatingId(bookingId);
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
        { status },
        token
      );

      setSuccess(result.message || `Booking ${status} successfully`);

      await fetchBookings();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update booking"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    rejected: bookings.filter((b) => b.status === "rejected").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  const filteredBookings = useMemo(() => {
    return bookings
      .filter((booking) => {
        const matchesFilter =
          filter === "all" || booking.status === filter;

        const searchText = search.toLowerCase();

        const matchesSearch =
          (booking.candidate?.name || "").toLowerCase().includes(searchText) ||
          (booking.candidate?.email || "").toLowerCase().includes(searchText);

        return matchesFilter && matchesSearch;
      })
      .sort(
        (a, b) =>
          new Date(a.scheduledAt).getTime() -
          new Date(b.scheduledAt).getTime()
      );
  }, [bookings, filter, search]);

  const renderBooking = (booking: Booking) => (
    <div
      key={booking._id}
      className="bg-[#11182D] border border-white/10 rounded-2xl p-6"
    >
      <div className="flex flex-col md:flex-row md:justify-between gap-5">
        <div>
          <h3 className="text-lg font-semibold">
            {booking.candidate?.name || "Candidate"}
          </h3>

          <p className="text-gray-400 text-sm mt-1">
            {booking.candidate?.email || "Email unavailable"}
          </p>

          <div className="flex flex-wrap gap-4 mt-5 text-sm text-gray-300">
            <span className="flex items-center gap-2">
              <CalendarDays size={16} className="text-indigo-400" />
              {new Date(booking.scheduledAt).toLocaleDateString("en-IN")}
            </span>

            <span className="flex items-center gap-2">
              <Clock size={16} className="text-indigo-400" />
              {booking.startTime} - {booking.endTime}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end gap-4">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
              booking.status === "pending"
                ? "bg-yellow-500/10 text-yellow-400"
                : booking.status === "confirmed"
                ? "bg-green-500/10 text-green-400"
                : booking.status === "completed"
                ? "bg-blue-500/10 text-blue-400"
                : "bg-red-500/10 text-red-400"
            }`}
          >
            {booking.status}
          </span>

          {booking.status === "pending" && (
            <div className="flex gap-3">
              <button
                disabled={updatingId === booking._id}
                onClick={() => updateStatus(booking._id, "confirmed")}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm"
              >
                <CheckCircle size={16} />
                Accept
              </button>

              <button
                disabled={updatingId === booking._id}
                onClick={() => updateStatus(booking._id, "rejected")}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm"
              >
                <XCircle size={16} />
                Reject
              </button>
            </div>
          )}

          {updatingId === booking._id && (
            <p className="text-xs text-gray-400">Updating booking...</p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080B18] text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <button
              onClick={() => navigate("/interviewer/dashboard")}
              className="flex items-center gap-2 text-gray-400 hover:text-white mb-5"
            >
              <ArrowLeft size={18} />
              Back to Dashboard
            </button>

            <h1 className="text-3xl font-bold">Booking Management</h1>

            <p className="text-gray-400 mt-2">
              Search, review and manage your interview bookings.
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

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl mb-6">
            {success}
          </div>
        )}

        {/* Booking Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
          {[
            { label: "Total", value: counts.all },
            { label: "Pending", value: counts.pending },
            { label: "Confirmed", value: counts.confirmed },
            { label: "Completed", value: counts.completed },
            { label: "Rejected", value: counts.rejected },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#11182D] border border-white/10 rounded-xl p-5"
            >
              <p className="text-gray-400 text-sm">{item.label}</p>
              <h2 className="text-3xl font-bold mt-2">
                {loading ? "..." : item.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="bg-[#11182D] border border-white/10 rounded-xl p-5 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-3 text-gray-500"
                size={18}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate name or email..."
                className="w-full bg-[#080B18] border border-white/10 rounded-lg py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="relative md:w-56">
              <Filter
                className="absolute left-3 top-3 text-gray-500"
                size={17}
              />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as BookingFilter)}
                className="w-full bg-[#080B18] border border-white/10 rounded-lg py-3 pl-10 pr-3 outline-none focus:border-indigo-500"
              >
                <option value="all">All Bookings</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Booking List */}
        <div className="flex items-center gap-2 mb-5">
          <Users className="text-indigo-400" size={21} />
          <h2 className="text-xl font-semibold">
            Bookings ({filteredBookings.length})
          </h2>
        </div>

        {loading ? (
          <p className="text-gray-400">Loading bookings...</p>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-[#11182D] border border-white/10 rounded-xl p-10 text-center">
            <CalendarDays size={38} className="mx-auto text-gray-500 mb-3" />
            <h3 className="font-semibold">No bookings found</h3>
            <p className="text-gray-400 text-sm mt-2">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map(renderBooking)}
          </div>
        )}

      </div>
    </div>
  );
}

export default InterviewerBookings;
