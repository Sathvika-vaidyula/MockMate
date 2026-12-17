
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

import {
  LayoutDashboard,
  Users,
  UserCheck,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Clock,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import { apiRequest } from "../services/api";

interface InterviewerProfile {
  _id: string;
  user?: {
    name?: string;
    email?: string;
    role?: string;
  };
  currentRole?: string;
  company?: string;
  experience?: number;
  skills?: string[];
  approvalStatus: string;
}

interface DashboardStats {
  totalCandidates: number;
  totalInterviewers: number;
  totalBookings: number;
  pendingApprovals: number;
}

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Candidates", icon: Users },
  { name: "Interviewers", icon: UserCheck },
  { name: "Bookings", icon: CalendarDays },
  { name: "Reports", icon: BarChart3 },
  { name: "Settings", icon: Settings },
];

function AdminDashboard() {
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [pendingInterviewers, setPendingInterviewers] = useState<
    InterviewerProfile[]
  >([]);

  const [stats, setStats] = useState<DashboardStats>({
    totalCandidates: 0,
    totalInterviewers: 0,
    totalBookings: 0,
    pendingApprovals: 0,
  });

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // FETCH PENDING INTERVIEWERS

  const fetchPendingInterviewers = useCallback(async () => {
    const token = sessionStorage.getItem("mockmateToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    const result = await apiRequest(
      "/admin/pending-interviewers",
      "GET",
      undefined,
      token
    );

    setPendingInterviewers(result.profiles || []);
  }, [navigate]);

  // FETCH DASHBOARD STATISTICS

  const fetchDashboardStats = useCallback(async () => {
    const token = sessionStorage.getItem("mockmateToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    const result = await apiRequest(
      "/admin/stats",
      "GET",
      undefined,
      token
    );

    setStats(result.stats);
  }, [navigate]);

  // LOAD DASHBOARD DATA

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchPendingInterviewers(),
        fetchDashboardStats(),
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchPendingInterviewers, fetchDashboardStats]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // SIDEBAR NAVIGATION

  const handleMenuClick = (menuName: string) => {
    setSidebarOpen(false);
    setMessage("");
    setError("");

    setActiveMenu(menuName);

    const routes: Record<string, string> = {
      Overview: "/admin/dashboard",
      Candidates: "/admin/candidates",
      Interviewers: "/admin/interviewers",
      Bookings: "/admin/bookings",
      Reports: "/admin/reports",
      Settings: "/admin/settings",
    };

    const destination = routes[menuName];

    if (destination) {
      navigate(destination);
    }
  };

  // APPROVE OR REJECT INTERVIEWER

  const handleApproval = async (
    profileId: string,
    action: "approve" | "reject"
  ) => {
    try {
      setActionLoading(profileId);
      setError("");
      setMessage("");

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        navigate("/admin/login");
        return;
      }

      const endpoint =
        action === "approve"
          ? `/admin/approve-interviewer/${profileId}`
          : `/admin/reject-interviewer/${profileId}`;

      const result = await apiRequest(
        endpoint,
        "PUT",
        {},
        token
      );

      setMessage(
        result.message ||
          `Interviewer ${
            action === "approve" ? "approved" : "rejected"
          } successfully.`
      );

      setPendingInterviewers((previous) =>
        previous.filter((profile) => profile._id !== profileId)
      );

      await fetchDashboardStats();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update interviewer application."
      );
    } finally {
      setActionLoading("");
    }
  };

  // LOGOUT

  const handleLogout = () => {
    sessionStorage.removeItem("mockmateToken");
    sessionStorage.removeItem("mockmateUser");

    navigate("/admin/login", { replace: true });
  };

  // ADMIN INFORMATION

  let adminUser = {
    name: "Administrator",
    email: "Platform Admin",
  };

  try {
    const storedUser = sessionStorage.getItem("mockmateUser");

    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);

      adminUser = {
        name: parsedUser.name || "Administrator",
        email: parsedUser.email || "Platform Admin",
      };
    }
  } catch {
    // Keep default Admin information
  }

  // STATISTICS DATA

  const dashboardCards = [
    {
      title: "Total Candidates",
      value: stats.totalCandidates,
      icon: Users,
    },
    {
      title: "Total Interviewers",
      value: stats.totalInterviewers,
      icon: UserCheck,
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings,
      icon: CalendarDays,
    },
    {
      title: "Pending Approvals",
      value: stats.pendingApprovals,
      icon: Clock,
    },
  ];

  // UI

  return (
    <div className="min-h-screen bg-[#080812] text-white md:flex">

      {/* MOBILE HEADER */}

      <div className="flex items-center justify-between border-b border-white/10 p-5 md:hidden">
        <h1 className="text-xl font-bold">
          MockMate Admin
        </h1>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* SIDEBAR */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-white/10 bg-[#101020] p-6 md:static md:block ${
          sidebarOpen ? "block" : "hidden"
        }`}
      >
        <div className="mb-10 flex items-center gap-3">
          <ShieldCheck
            className="text-violet-400"
            size={30}
          />

          <div>
            <h2 className="text-xl font-bold">
              MockMate
            </h2>

            <p className="text-xs text-gray-400">
              Admin Panel
            </p>
          </div>
        </div>

        <p className="mb-4 text-xs uppercase tracking-widest text-gray-500">
          Management
        </p>

        {/* SIDEBAR NAVIGATION */}

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() => handleMenuClick(item.name)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
                  activeMenu === item.name
                    ? "bg-violet-600 text-white"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* LOGOUT */}

        <button
          onClick={handleLogout}
          className="absolute bottom-8 left-6 right-6 flex items-center gap-3 rounded-xl px-4 py-3 text-gray-400 transition hover:bg-white/5 hover:text-red-400"
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}

      <main className="min-w-0 flex-1 p-6 md:p-10">

        {/* HEADER */}

        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-violet-400">
              Administration
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              {activeMenu}
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Manage and monitor your MockMate platform.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <ShieldCheck
              className="text-violet-400"
              size={22}
            />

            <div>
              <p className="text-sm font-semibold">
                {adminUser.name}
              </p>

              <p className="text-xs text-gray-400">
                {adminUser.email}
              </p>
            </div>
          </div>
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

        {/* OVERVIEW */}

        {activeMenu === "Overview" && (
          <>
            {/* STATISTICS CARDS */}

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {dashboardCards.map((stat, index) => {
                const Icon = stat.icon;

                return (
                  <motion.div
                    key={stat.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="rounded-2xl border border-white/10 bg-white/5 p-6"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-400">
                        {stat.title}
                      </p>

                      <Icon
                        className="text-violet-400"
                        size={22}
                      />
                    </div>

                    <h2 className="mt-5 text-3xl font-bold">
                      {loading ? "..." : stat.value}
                    </h2>
                  </motion.div>
                );
              })}
            </div>

            {/* PENDING APPROVALS */}

            <section className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">
                    Pending Interviewer Approvals
                  </h2>

                  <p className="mt-1 text-sm text-gray-400">
                    Review interviewer applications.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs text-yellow-400">
                    {pendingInterviewers.length} Pending
                  </span>

                  <button
                    onClick={loadDashboardData}
                    disabled={loading}
                    className="rounded-lg border border-white/10 p-2 text-gray-300 hover:bg-white/10 disabled:opacity-50"
                    title="Refresh dashboard"
                  >
                    <RefreshCw
                      size={17}
                      className={loading ? "animate-spin" : ""}
                    />
                  </button>
                </div>
              </div>

              {loading ? (
                <p className="py-8 text-center text-gray-400">
                  Loading dashboard data...
                </p>
              ) : pendingInterviewers.length === 0 ? (
                <div className="py-10 text-center">
                  <CheckCircle2
                    size={40}
                    className="mx-auto mb-3 text-gray-500"
                  />

                  <h3 className="font-semibold">
                    No Pending Applications
                  </h3>

                  <p className="mt-2 text-sm text-gray-400">
                    New interviewer applications will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingInterviewers.map((profile) => (
                    <div
                      key={profile._id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-black/20 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="font-semibold">
                          {profile.user?.name || "Interviewer"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-400">
                          {profile.user?.email || "Email unavailable"}
                        </p>

                        <p className="mt-2 text-sm text-gray-300">
                          {profile.currentRole || "Role not provided"}
                          {profile.company
                            ? ` · ${profile.company}`
                            : ""}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {profile.experience ?? 0} years experience
                          {profile.skills?.length
                            ? ` · ${profile.skills.join(", ")}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleApproval(profile._id, "approve")
                          }
                          disabled={actionLoading !== ""}
                          className="rounded-lg bg-green-500/10 px-4 py-2 text-sm text-green-400 hover:bg-green-500/20 disabled:opacity-50"
                        >
                          <CheckCircle2
                            size={15}
                            className="mr-1 inline"
                          />

                          {actionLoading === profile._id
                            ? "Processing..."
                            : "Approve"}
                        </button>

                        <button
                          onClick={() =>
                            handleApproval(profile._id, "reject")
                          }
                          disabled={actionLoading !== ""}
                          className="rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                        >
                          {actionLoading === profile._id
                            ? "Processing..."
                            : "Reject"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;
