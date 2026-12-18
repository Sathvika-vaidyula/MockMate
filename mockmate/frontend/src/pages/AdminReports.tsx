
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Users,
  CalendarCheck,
  Star,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  UserCheck,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "../services/api";

type UserStats = {
  total: number;
  candidates: number;
  interviewers: number;
  admins: number;
  active: number;
  inactive: number;
};

type BookingStats = {
  total: number;
  pending: number;
  confirmed: number;
  rejected: number;
  cancelled: number;
  completed: number;
};

type FeedbackStats = {
  total: number;
  averageOverallRating: number;
  averageTechnicalRating: number;
  averageProblemSolvingRating: number;
};

type Person = {
  _id: string;
  name?: string;
  email?: string;
};

type Booking = {
  _id: string;
  candidate?: Person;
  interviewer?: Person;
  scheduledAt: string;
  startTime: string;
  endTime: string;
  status: string;
};

type Feedback = {
  _id: string;
  candidate?: Person;
  interviewer?: Person;
  overallRating: number;
  technicalRating: number;
  problemSolvingRating: number;
  createdAt: string;
};

type Reports = {
  users: UserStats;
  bookings: BookingStats;
  feedback: FeedbackStats;
  recentBookings: Booking[];
  recentFeedback: Feedback[];
};

const initialReports: Reports = {
  users: {
    total: 0,
    candidates: 0,
    interviewers: 0,
    admins: 0,
    active: 0,
    inactive: 0,
  },
  bookings: {
    total: 0,
    pending: 0,
    confirmed: 0,
    rejected: 0,
    cancelled: 0,
    completed: 0,
  },
  feedback: {
    total: 0,
    averageOverallRating: 0,
    averageTechnicalRating: 0,
    averageProblemSolvingRating: 0,
  },
  recentBookings: [],
  recentFeedback: [],
};

const formatDate = (date?: string) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  completed: "bg-green-500/10 text-green-400 border-green-500/20",
  rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  cancelled: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

export default function AdminReports() {
  const [reports, setReports] = useState<Reports>(initialReports);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        throw new Error("Admin session not found. Please log in again.");
      }

      const result = await apiRequest(
        "/admin/reports",
        "GET",
        undefined,
        token
      );

      setReports(result.reports || initialReports);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load reports."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const bookingStatuses = [
    {
      label: "Pending",
      value: reports.bookings.pending,
      color: "bg-yellow-400",
      icon: Clock,
    },
    {
      label: "Confirmed",
      value: reports.bookings.confirmed,
      color: "bg-blue-400",
      icon: CheckCircle2,
    },
    {
      label: "Completed",
      value: reports.bookings.completed,
      color: "bg-green-400",
      icon: CalendarCheck,
    },
    {
      label: "Rejected",
      value: reports.bookings.rejected,
      color: "bg-red-400",
      icon: XCircle,
    },
    {
      label: "Cancelled",
      value: reports.bookings.cancelled,
      color: "bg-gray-400",
      icon: AlertCircle,
    },
  ];

  const bookingPercentage = (value: number) => {
    if (!reports.bookings.total) return 0;
    return (value / reports.bookings.total) * 100;
  };

  const statCards = [
    {
      label: "Total Users",
      value: reports.users.total,
      icon: Users,
    },
    {
      label: "Candidates",
      value: reports.users.candidates,
      icon: UserCheck,
    },
    {
      label: "Interviewers",
      value: reports.users.interviewers,
      icon: ShieldCheck,
    },
    {
      label: "Active Users",
      value: reports.users.active,
      icon: Activity,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080812] p-8 text-white flex items-center justify-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto mb-3 animate-spin text-violet-400"
            size={30}
          />
          <p className="text-sm text-gray-400">
            Loading admin reports...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080812] p-4 text-white md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* HEADER */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-violet-400">
              Administration
            </p>
            <h1 className="mt-2 text-3xl font-bold">
              Reports & Analytics
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Monitor users, bookings and platform performance.
            </p>
          </div>

          <button
            onClick={() => fetchReports(true)}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-300 transition hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh Reports
          </button>
        </div>

        {/* ERROR */}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button
              onClick={() => fetchReports()}
              className="ml-auto underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* USER OVERVIEW */}

        <section>
          <div className="mb-5 flex items-center gap-3">
            <Users className="text-violet-400" size={21} />
            <h2 className="text-xl font-semibold">
              User Overview
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-violet-500/30"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">
                      {item.label}
                    </p>
                    <Icon className="text-violet-400" size={23} />
                  </div>

                  <h3 className="mt-5 text-3xl font-bold">
                    {item.value}
                  </h3>
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {[
              {
                label: "Administrators",
                value: reports.users.admins,
              },
              {
                label: "Inactive Users",
                value: reports.users.inactive,
              },
              {
                label: "Active User Percentage",
                value: reports.users.total
                  ? `${(
                      (reports.users.active / reports.users.total) *
                      100
                    ).toFixed(1)}%`
                  : "0%",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/10 bg-white/5 p-5"
              >
                <p className="text-sm text-gray-400">
                  {item.label}
                </p>
                <p className="mt-2 text-2xl font-bold">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* BOOKING OVERVIEW */}

        <section>
          <div className="mb-5 flex items-center gap-3">
            <CalendarCheck className="text-violet-400" size={21} />
            <h2 className="text-xl font-semibold">
              Booking Overview
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm text-gray-400">
                Total Bookings
              </p>
              <h3 className="mt-3 text-4xl font-bold">
                {reports.bookings.total}
              </h3>
              <p className="mt-3 text-xs text-gray-500">
                All booking records
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 lg:col-span-2">
              <h3 className="mb-6 font-semibold">
                Booking Status Distribution
              </h3>

              <div className="space-y-5">
                {bookingStatuses.map((item) => {
                  const Icon = item.icon;
                  const percentage = bookingPercentage(item.value);

                  return (
                    <div key={item.label}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-gray-400">
                          <Icon size={16} />
                          {item.label}
                        </span>

                        <span className="font-medium text-white">
                          {item.value} ({percentage.toFixed(1)}%)
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* FEEDBACK OVERVIEW */}

        <section>
          <div className="mb-5 flex items-center gap-3">
            <Star className="text-violet-400" size={21} />
            <h2 className="text-xl font-semibold">
              Feedback Overview
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Feedback",
                value: reports.feedback.total.toString(),
              },
              {
                label: "Overall Rating",
                value: reports.feedback.averageOverallRating.toFixed(2),
              },
              {
                label: "Technical Rating",
                value: reports.feedback.averageTechnicalRating.toFixed(2),
              },
              {
                label: "Problem Solving Rating",
                value: reports.feedback.averageProblemSolvingRating.toFixed(2),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <p className="text-sm text-gray-400">
                  {item.label}
                </p>

                <h3 className="mt-3 text-2xl font-bold">
                  {item.value}
                  {item.label !== "Total Feedback" && (
                    <span className="ml-1 text-sm font-normal text-gray-500">
                      / 5
                    </span>
                  )}
                </h3>

                {item.label !== "Total Feedback" && (
                  <div className="mt-3 flex gap-1 text-yellow-400">
                    {Array.from({ length: 5 }).map((_, index) => {
                      const rating = Number(item.value);

                      return (
                        <Star
                          key={index}
                          size={15}
                          fill={
                            index < Math.round(rating)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* RECENT BOOKINGS */}

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="flex items-center gap-3 border-b border-white/10 p-6">
            <CalendarCheck className="text-violet-400" size={21} />
            <h2 className="text-lg font-semibold">
              Recent Bookings
            </h2>
          </div>

          {reports.recentBookings.length === 0 ? (
            <p className="p-6 text-sm text-gray-400">
              No bookings available.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-white/5 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Candidate</th>
                    <th className="px-5 py-4">Interviewer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Time</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {reports.recentBookings.map((booking) => (
                    <tr
                      key={booking._id}
                      className="transition hover:bg-white/5"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">
                          {booking.candidate?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {booking.candidate?.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-white">
                          {booking.interviewer?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {booking.interviewer?.email || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-400">
                        {formatDate(booking.scheduledAt)}
                      </td>

                      <td className="px-5 py-4 text-gray-400">
                        {booking.startTime} - {booking.endTime}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                            statusStyles[booking.status] ||
                            "bg-white/5 text-gray-400 border-white/10"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* RECENT FEEDBACK */}

        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <div className="flex items-center gap-3 border-b border-white/10 p-6">
            <MessageSquare className="text-violet-400" size={21} />
            <h2 className="text-lg font-semibold">
              Recent Feedback
            </h2>
          </div>

          {reports.recentFeedback.length === 0 ? (
            <p className="p-6 text-sm text-gray-400">
              No feedback submissions available.
            </p>
          ) : (
            <div className="divide-y divide-white/10">
              {reports.recentFeedback.map((feedback) => (
                <div
                  key={feedback._id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-medium text-white">
                      {feedback.candidate?.name || "Unknown candidate"}
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Interviewer:{" "}
                      {feedback.interviewer?.name || "Unknown interviewer"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(feedback.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 px-3 py-2 text-yellow-400">
                      Overall: {feedback.overallRating}/5
                    </span>

                    <span className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2 text-blue-400">
                      Technical: {feedback.technicalRating}/5
                    </span>

                    <span className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-violet-400">
                      Problem Solving: {feedback.problemSolvingRating}/5
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}