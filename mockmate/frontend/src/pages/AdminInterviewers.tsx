
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Building2,
  BriefcaseBusiness,
  GraduationCap,
} from "lucide-react";

import { apiRequest } from "../services/api";

interface Interviewer {
  _id: string;
  user?: {
    _id?: string;
    name?: string;
    email?: string;
    role?: string;
    isActive?: boolean;
  };
  currentRole?: string;
  company?: string;
  experience?: number;
  skills?: string[];
  approvalStatus: "pending" | "approved" | "rejected";
  createdAt?: string;
}

type StatusFilter = "all" | "pending" | "approved" | "rejected";

const AdminInterviewers = () => {
  const navigate = useNavigate();

  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchInterviewers = useCallback(async () => {
    const token = sessionStorage.getItem("mockmateToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await apiRequest(
        "/admin/interviewers",
        "GET",
        undefined,
        token
      );

      setInterviewers(result.interviewers || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load interviewers."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchInterviewers();
  }, [fetchInterviewers]);

  const handleApproval = async (
    interviewerId: string,
    action: "approve" | "reject"
  ) => {
    const interviewer = interviewers.find(
      (item) => item._id === interviewerId
    );

    const interviewerName = interviewer?.user?.name || "this interviewer";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${interviewerName}?`
    );

    if (!confirmed) return;

    const token = sessionStorage.getItem("mockmateToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      setUpdatingId(interviewerId);
      setError("");
      setMessage("");

      const endpoint =
        action === "approve"
          ? `/admin/approve-interviewer/${interviewerId}`
          : `/admin/reject-interviewer/${interviewerId}`;

      const result = await apiRequest(
        endpoint,
        "PUT",
        {},
        token
      );

      if (result.profile) {
        setInterviewers((previous) =>
          previous.map((item) =>
            item._id === interviewerId ? result.profile : item
          )
        );
      } else {
        await fetchInterviewers();
      }

      setMessage(
        result.message ||
          `Interviewer ${action === "approve" ? "approved" : "rejected"} successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update interviewer status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const filteredInterviewers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return interviewers.filter((interviewer) => {
      const matchesSearch = [
        interviewer.user?.name,
        interviewer.user?.email,
        interviewer.currentRole,
        interviewer.company,
        ...(interviewer.skills || []),
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "all" ||
        interviewer.approvalStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [interviewers, search, statusFilter]);

  const pendingCount = interviewers.filter(
    (item) => item.approvalStatus === "pending"
  ).length;

  const approvedCount = interviewers.filter(
    (item) => item.approvalStatus === "approved"
  ).length;

  const rejectedCount = interviewers.filter(
    (item) => item.approvalStatus === "rejected"
  ).length;

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-500/10 text-green-400";
      case "rejected":
        return "bg-red-500/10 text-red-400";
      default:
        return "bg-yellow-500/10 text-yellow-400";
    }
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
              Interviewer Management
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Review and manage registered interviewer profiles.
            </p>
          </div>

          <button
            onClick={fetchInterviewers}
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

        {/* SUCCESS MESSAGE */}

        {message && (
          <div className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
            {message}
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* STATISTICS */}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <Users className="mb-3 text-violet-400" size={23} />
            <p className="text-sm text-gray-400">Total Interviewers</p>
            <h2 className="mt-1 text-2xl font-bold">
              {interviewers.length}
            </h2>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <Clock className="mb-3 text-yellow-400" size={23} />
            <p className="text-sm text-gray-400">Pending</p>
            <h2 className="mt-1 text-2xl font-bold">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <CheckCircle2 className="mb-3 text-green-400" size={23} />
            <p className="text-sm text-gray-400">Approved</p>
            <h2 className="mt-1 text-2xl font-bold">
              {approvedCount}
            </h2>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <XCircle className="mb-3 text-red-400" size={23} />
            <p className="text-sm text-gray-400">Rejected</p>
            <h2 className="mt-1 text-2xl font-bold">
              {rejectedCount}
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
              placeholder="Search name, email, company or skills..."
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
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* INTERVIEWER LIST */}

        <div className="space-y-4">

          {loading ? (
            <div className="rounded-xl border border-white/10 bg-white/5 py-12 text-center text-gray-400">
              Loading interviewers...
            </div>
          ) : filteredInterviewers.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/5 py-12 text-center">
              <Users
                size={38}
                className="mx-auto mb-3 text-gray-500"
              />
              <h3 className="font-semibold">
                No Interviewers Found
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            filteredInterviewers.map((interviewer) => (
              <div
                key={interviewer._id}
                className="rounded-xl border border-white/10 bg-white/5 p-5"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">

                  {/* PROFILE INFORMATION */}

                  <div className="flex-1">

                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-lg font-semibold">
                        {interviewer.user?.name || "Interviewer"}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs capitalize ${getStatusStyle(
                          interviewer.approvalStatus
                        )}`}
                      >
                        {interviewer.approvalStatus}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-400">
                      {interviewer.user?.email || "Email unavailable"}
                    </p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">

                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <BriefcaseBusiness
                          size={17}
                          className="text-violet-400"
                        />
                        {interviewer.currentRole || "Role not provided"}
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <Building2
                          size={17}
                          className="text-violet-400"
                        />
                        {interviewer.company || "Company not provided"}
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <GraduationCap
                          size={17}
                          className="text-violet-400"
                        />
                        {interviewer.experience ?? 0} years experience
                      </div>

                      <div className="text-sm text-gray-400">
                        Registered:{" "}
                        {interviewer.createdAt
                          ? new Date(interviewer.createdAt).toLocaleDateString()
                          : "Not available"}
                      </div>
                    </div>

                    {/* SKILLS */}

                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Skills
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {interviewer.skills?.length ? (
                          interviewer.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-gray-500">
                            No skills added
                          </span>
                        )}
                      </div>
                    </div>

                    {/* ACCOUNT STATUS */}

                    {interviewer.user?.isActive === false && (
                      <p className="mt-3 text-xs text-red-400">
                        This interviewer account is inactive.
                      </p>
                    )}
                  </div>

                  {/* ACTION BUTTONS */}

                  {interviewer.approvalStatus === "pending" && (
                    <div className="flex gap-2 lg:min-w-[210px] lg:justify-end">
                      <button
                        onClick={() =>
                          handleApproval(interviewer._id, "approve")
                        }
                        disabled={updatingId !== ""}
                        className="flex items-center gap-1 rounded-lg bg-green-500/10 px-4 py-2 text-sm text-green-400 transition hover:bg-green-500/20 disabled:opacity-50"
                      >
                        <CheckCircle2 size={16} />
                        {updatingId === interviewer._id
                          ? "Processing..."
                          : "Approve"}
                      </button>

                      <button
                        onClick={() =>
                          handleApproval(interviewer._id, "reject")
                        }
                        disabled={updatingId !== ""}
                        className="flex items-center gap-1 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <p className="mt-5 text-sm text-gray-500">
          Showing {filteredInterviewers.length} of {interviewers.length} interviewers
        </p>
      </div>
    </div>
  );
};

export default AdminInterviewers;
