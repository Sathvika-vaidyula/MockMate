
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Video,
  Star,
  Briefcase,
  Clock,
  ArrowRight,
  User,
  LogOut,
  LayoutDashboard,
  CalendarDays,
  SlidersHorizontal,
} from "lucide-react";

import { apiRequest } from "../services/api";

type Interviewer = {
  _id: string;
  user?: {
    _id?: string;
    name?: string;
    email?: string;
  };
  name?: string;
  currentRole?: string;
  company?: string;
  experience?: number;
  skills?: string[];
  expertise?: string[];
  hourlyRate?: number;
  approvalStatus?: string;
};

function FindInterviewers() {
  const navigate = useNavigate();

  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(
    sessionStorage.getItem("mockmateUser") || "{}"
  );

  useEffect(() => {
    const fetchInterviewers = async () => {
      try {
        const result = await apiRequest("/interviewers", "GET");

        const list = Array.isArray(result)
          ? result
          : result.interviewers || result.data || [];

        setInterviewers(list);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load interviewers."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInterviewers();
  }, []);

  const allSkills = [
    "All",
    ...new Set(
      interviewers.flatMap((interviewer) => [
        ...(interviewer.skills || []),
        ...(interviewer.expertise || []),
      ])
    ),
  ];

  const filteredInterviewers = interviewers.filter((interviewer) => {
    const name = interviewer.user?.name || interviewer.name || "";
    const role = interviewer.currentRole || "";
    const company = interviewer.company || "";

    const searchMatch = `${name} ${role} ${company} ${
      interviewer.skills?.join(" ") || ""
    } ${interviewer.expertise?.join(" ") || ""}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const skills = [
      ...(interviewer.skills || []),
      ...(interviewer.expertise || []),
    ];

    const skillMatch =
      selectedSkill === "All" || skills.includes(selectedSkill);

    return searchMatch && skillMatch;
  });

  const handleLogout = () => {
    sessionStorage.removeItem("mockmateToken");
    sessionStorage.removeItem("mockmateUser");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#080B18] text-white flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#111629] border-r border-white/10 p-6 flex-col">

        <div className="flex items-center gap-3 mb-12">
          <Video size={30} className="text-violet-400" />
          <h1 className="text-2xl font-bold">MockMate</h1>
        </div>

        <nav className="space-y-3 flex-1">
          <button
            onClick={() => navigate("/candidate/dashboard")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button className="w-full flex items-center gap-3 p-3 rounded-xl bg-violet-600">
            <Search size={20} />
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

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10">

        {/* Header */}
        <div className="mb-9">
          <p className="text-violet-400 text-sm font-semibold">
            EXPLORE EXPERTS
          </p>

          <h2 className="text-3xl font-bold mt-2">
            Find Your Interviewer
          </h2>

          <p className="text-gray-400 mt-2">
            Connect with experienced professionals and prepare
            for your next career opportunity.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">

          <div className="flex items-center gap-3 bg-[#111629] border border-white/10 rounded-xl px-4 flex-1">
            <Search className="text-gray-500" size={20} />

            <input
              type="text"
              placeholder="Search by name, role, company or skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent py-4 outline-none text-white placeholder:text-gray-500"
            />
          </div>

          <div className="flex items-center gap-3 bg-[#111629] border border-white/10 rounded-xl px-4">
            <SlidersHorizontal size={18} className="text-violet-400" />

            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="bg-transparent py-4 outline-none text-white"
            >
              {allSkills.map((skill) => (
                <option key={skill} value={skill} className="bg-[#111629]">
                  {skill}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result Count */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold">
            Available Interviewers
          </h3>

          <p className="text-gray-400 text-sm">
            {filteredInterviewers.length} professionals found
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <p className="text-gray-400 text-center py-16">
            Loading interviewers...
          </p>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-5">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredInterviewers.length === 0 && (
          <div className="bg-[#111629] border border-white/10 rounded-2xl p-12 text-center">
            <User size={42} className="mx-auto text-gray-500 mb-4" />

            <h3 className="text-xl font-semibold">
              No interviewers found
            </h3>

            <p className="text-gray-400 mt-2">
              Try changing your search or skill filter.
            </p>
          </div>
        )}

        {/* Interviewer Cards */}
        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">

            {filteredInterviewers.map((interviewer) => {
              const name =
                interviewer.user?.name ||
                interviewer.name ||
                "Interviewer";

              const skills = [
                ...new Set([
                  ...(interviewer.skills || []),
                  ...(interviewer.expertise || []),
                ]),
              ];

              return (
                <div
                  key={interviewer._id}
                  className="bg-[#111629] border border-white/10 rounded-2xl p-6 hover:border-violet-500/50 transition duration-300"
                >

                  {/* Profile */}
                  <div className="flex items-center gap-4 mb-5">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xl font-bold">
                      {name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3 className="font-bold text-lg">
                        {name}
                      </h3>

                      <p className="text-violet-400 text-sm">
                        {interviewer.currentRole || "Professional"}
                      </p>
                    </div>
                  </div>

                  {/* Company */}
                  <div className="flex items-center gap-2 text-gray-400 text-sm mb-3">
                    <Briefcase size={16} />
                    {interviewer.company || "Company not specified"}
                  </div>

                  {/* Experience */}
                  <div className="flex items-center gap-2 text-gray-400 text-sm mb-4">
                    <Clock size={16} />
                    {interviewer.experience ?? "Not specified"} years experience
                  </div>

                  {/* Skills */}
                  <div className="mb-5">
                    <p className="text-gray-400 text-sm mb-3">
                      Skills & Expertise
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {skills.length > 0 ? (
                        skills.slice(0, 5).map((skill) => (
                          <span
                            key={skill}
                            className="text-xs bg-violet-500/10 text-violet-300 border border-violet-500/20 px-3 py-2 rounded-lg"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 text-sm">
                          Skills not added
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Rate */}
                  <div className="flex items-center justify-between border-t border-white/10 pt-5">
                    <div>
                      <p className="text-gray-500 text-xs">
                        Hourly Rate
                      </p>

                      <p className="font-bold text-lg">
                        {interviewer.hourlyRate != null
                          ? `₹${interviewer.hourlyRate}`
                          : "Not specified"}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        navigate(`/interviewers/${interviewer._id}`)
                      }
                      className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-4 py-3 rounded-xl text-sm font-semibold transition"
                    >
                      View Profile
                      <ArrowRight size={16} />
                    </button>
                  </div>

                </div>
              );
            })}

          </div>
        )}

      </main>
    </div>
  );
}

export default FindInterviewers;
