
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Users, ArrowLeft, UserCheck, UserX, RefreshCw } from "lucide-react";
import { apiRequest } from "../services/api";

interface Candidate {
  _id: string;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

const AdminCandidates = () => {
  const navigate = useNavigate();

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("mockmateToken");

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/admin/login");
        return;
      }

      const result = await apiRequest(
        "/admin/candidates",
        "GET",
        undefined,
        token
      );

      setCandidates(result.candidates || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load candidates"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleStatusChange = async (candidate: Candidate) => {
    const newStatus = !candidate.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${candidate.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(candidate._id);
      setError("");

      const result = await apiRequest(
        `/admin/candidates/${candidate._id}/status`,
        "PUT",
        { isActive: newStatus },
        token || undefined
      );

      setCandidates((previous) =>
        previous.map((item) =>
          item._id === candidate._id
            ? result.candidate
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update candidate"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredCandidates = useMemo(() => {
    const query = search.toLowerCase().trim();

    return candidates.filter(
      (candidate) =>
        candidate.name.toLowerCase().includes(query) ||
        candidate.email.toLowerCase().includes(query)
    );
  }, [candidates, search]);

  const activeCount = candidates.filter((c) => c.isActive).length;
  const inactiveCount = candidates.length - activeCount;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto">

        <button
          onClick={() => navigate("/admin/dashboard")}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Candidate Management</h1>
            <p className="text-slate-400 mt-2">
              View and manage registered candidate accounts.
            </p>
          </div>

          <button
            onClick={fetchCandidates}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <Users className="text-blue-400 mb-3" size={24} />
            <p className="text-slate-400 text-sm">Total Candidates</p>
            <h2 className="text-2xl font-bold mt-1">{candidates.length}</h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <UserCheck className="text-green-400 mb-3" size={24} />
            <p className="text-slate-400 text-sm">Active Candidates</p>
            <h2 className="text-2xl font-bold mt-1">{activeCount}</h2>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <UserX className="text-red-400 mb-3" size={24} />
            <p className="text-slate-400 text-sm">Inactive Candidates</p>
            <h2 className="text-2xl font-bold mt-1">{inactiveCount}</h2>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="relative mb-6">
            <Search
              className="absolute left-3 top-3 text-slate-500"
              size={18}
            />
            <input
              type="text"
              placeholder="Search candidates by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg py-3 pl-10 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          {error && (
            <p className="bg-red-500/10 text-red-400 p-3 rounded-lg mb-4">
              {error}
            </p>
          )}

          {loading ? (
            <p className="text-center text-slate-400 py-10">
              Loading candidates...
            </p>
          ) : filteredCandidates.length === 0 ? (
            <p className="text-center text-slate-400 py-10">
              No candidates found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[650px]">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-sm">
                    <th className="py-4 px-3">Candidate</th>
                    <th className="py-4 px-3">Registered</th>
                    <th className="py-4 px-3">Status</th>
                    <th className="py-4 px-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCandidates.map((candidate) => (
                    <tr
                      key={candidate._id}
                      className="border-b border-slate-800/70"
                    >
                      <td className="py-4 px-3">
                        <p className="font-medium">{candidate.name}</p>
                        <p className="text-sm text-slate-400">
                          {candidate.email}
                        </p>
                      </td>

                      <td className="py-4 px-3 text-sm text-slate-400">
                        {new Date(candidate.createdAt).toLocaleDateString()}
                      </td>

                      <td className="py-4 px-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            candidate.isActive
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {candidate.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="py-4 px-3">
                        <button
                          onClick={() => handleStatusChange(candidate)}
                          disabled={updatingId === candidate._id}
                          className={`px-3 py-2 rounded-lg text-sm disabled:opacity-50 ${
                            candidate.isActive
                              ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                              : "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                          }`}
                        >
                          {updatingId === candidate._id
                            ? "Updating..."
                            : candidate.isActive
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCandidates;
