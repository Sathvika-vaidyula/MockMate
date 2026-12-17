
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Users,
  CalendarCheck,
} from "lucide-react";

import { apiRequest } from "../services/api";

interface BookingUser {
  _id?: string;
  name?: string;
  email?: string;
}

interface Booking {
  _id: string;
  candidate?: BookingUser;
  interviewer?: BookingUser;
  status: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  scheduledAt?: string;
  createdAt?: string;
  slot?: {
    date?: string;
    startTime?: string;
    endTime?: string;
  };
  interviewerProfile?: {
    user?: BookingUser;
  };
}

type StatusFilter =
  | "all"
  | "pending"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed";

const AdminBookings = () => {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    const token = sessionStorage.getItem("mockmateToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await apiRequest(
        "/admin/bookings",
        "GET",
        undefined,
        token
      );

      setBookings(result.bookings || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const getCandidateName = (booking: Booking) =>
    booking.candidate?.name || "Candidate unavailable";

  const getCandidateEmail = (booking: Booking) =>
    booking.candidate?.email || "";

  const getInterviewerName = (booking: Booking) =>
    booking.interviewer?.name ||
    booking.interviewerProfile?.user?.name ||
    "Interviewer unavailable";

  const getInterviewerEmail = (booking: Booking) =>
    booking.interviewer?.email ||
    booking.interviewerProfile?.user?.email ||
    "";

  const getBookingDate = (booking: Booking) =>
    booking.date ||
    booking.slot?.date ||
    booking.scheduledAt ||
    booking.createdAt;

  const getBookingTime = (booking: Booking) => {
    const start = booking.startTime || booking.slot?.startTime;
    const end = booking.endTime || booking.slot?.endTime;

    if (start && end) return `${start} – ${end}`;
    if (start) return start;

    return "Time unavailable";
  };

  const filteredBookings = useMemo(() => {
    const query = search.toLowerCase().trim();

    return bookings.filter((booking) => {
      const searchText = [
        getCandidateName(booking),
        getCandidateEmail(booking),
        getInterviewerName(booking),
        getInterviewerEmail(booking),
        booking._id,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        booking.status?.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [bookings, search, statusFilter]);

  const countStatus = (status: StatusFilter) =>
    status === "all"
      ? bookings.length
      : bookings.filter(
          (booking) => booking.status?.toLowerCase() === status
        ).length;

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "bg-green-500/10 text-green-400";
      case "completed":
        return "bg-blue-500/10 text-blue-400";
      case "rejected":
        return "bg-red-500/10 text-red-400";
      case "cancelled":
        return "bg-gray-500/10 text-gray-400";
      default:
        return "bg-yellow-500/10 text-yellow-400";
    }
  };

  const formatDate = (value?: string) => {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#080812] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}

        <button
          onClick={() => navigate("/admin/dashboard")}
          className="mb-8 flex items-center gap-2 text-gray-400 transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-violet-400">
              Admin Management
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Booking Management
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              View and monitor all MockMate interview bookings.
            </p>
          </div>

          <button
            onClick={fetchBookings}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* STATISTICS */}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <CalendarDays className="mb-3 text-violet-400" size={23} />
            <p className="text-sm text-gray-400">Total Bookings</p>
            <h2 className="mt-1 text-2xl font-bold">
              {bookings.length}
            </h2>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <Clock className="mb-3 text-yellow-400" size={23} />
            <p className="text-sm text-gray-400">Pending</p>
            <h2 className="mt-1 text-2xl font-bold">
              {countStatus("pending")}
            </h2>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <CheckCircle2 className="mb-3 text-green-400" size={23} />
            <p className="text-sm text-gray-400">Confirmed</p>
            <h2 className="mt-1 text-2xl font-bold">
              {countStatus("confirmed")}
            </h2>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <CalendarCheck className="mb-3 text-blue-400" size={23} />
            <p className="text-sm text-gray-400">Completed</p>
            <h2 className="mt-1 text-2xl font-bold">
              {countStatus("completed")}
            </h2>
          </div>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-white/10 bg-white/5 p-5 md:flex-row">

          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-3 text-gray-500"
              size={18}
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search candidate, interviewer or booking ID..."
              className="w-full rounded-lg border border-white/10 bg-[#101020] py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="rounded-lg border border-white/10 bg-[#101020] px-4 py-3 text-sm outline-none focus:border-violet-500"
          >
            <option value="all">All Bookings</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* BOOKING LIST */}

        <div className="space-y-4">

          {loading ? (
            <div className="rounded-xl border border-white/10 bg-white/5 py-12 text-center text-gray-400">
              Loading bookings...
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/5 py-12 text-center">
              <CalendarDays
                size={38}
                className="mx-auto mb-3 text-gray-500"
              />

              <h3 className="font-semibold">
                No Bookings Found
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            filteredBookings.map((booking) => (
              <div
                key={booking._id}
                className="rounded-xl border border-white/10 bg-white/5 p-5"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                  {/* PARTICIPANTS */}

                  <div className="grid flex-1 gap-5 md:grid-cols-2">

                    <div>
                      <p className="mb-2 text-xs uppercase tracking-wider text-gray-500">
                        Candidate
                      </p>

                      <div className="flex items-center gap-2">
                        <Users size={17} className="text-violet-400" />

                        <p className="font-semibold">
                          {getCandidateName(booking)}
                        </p>
                      </div>

                      <p className="mt-1 text-sm text-gray-400">
                        {getCandidateEmail(booking)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs uppercase tracking-wider text-gray-500">
                        Interviewer
                      </p>

                      <div className="flex items-center gap-2">
                        <Users size={17} className="text-violet-400" />

                        <p className="font-semibold">
                          {getInterviewerName(booking)}
                        </p>
                      </div>

                      <p className="mt-1 text-sm text-gray-400">
                        {getInterviewerEmail(booking)}
                      </p>
                    </div>
                  </div>

                  {/* BOOKING DETAILS */}

                  <div className="flex flex-wrap items-center gap-5 lg:min-w-[280px] lg:justify-end">

                    <div>
                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <CalendarDays
                          size={16}
                          className="text-violet-400"
                        />
                        {formatDate(getBookingDate(booking))}
                      </div>

                      <div className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                        <Clock size={16} />
                        {getBookingTime(booking)}
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs capitalize ${getStatusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <p className="break-all text-xs text-gray-500">
                    Booking ID: {booking._id}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        <p className="mt-5 text-sm text-gray-500">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </p>
      </div>
    </div>
  );
};

export default AdminBookings;
