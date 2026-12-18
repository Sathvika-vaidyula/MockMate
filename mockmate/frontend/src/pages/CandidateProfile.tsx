

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Video,
  LayoutDashboard,
  Search,
  CalendarDays,
  User,
  LogOut,
  Save,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import { apiRequest } from "../services/api";

type ProfileData = {
  education: string;
  experience: string;
  skills: string;
  preferredTechnologies: string;
  bio: string;
};

function CandidateProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileData>({
    education: "",
    experience: "",
    skills: "",
    preferredTechnologies: "",
    bio: "",
  });

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [profileExists, setProfileExists] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = sessionStorage.getItem("mockmateToken");
        const storedUser = sessionStorage.getItem("mockmateUser");

        if (!token || !storedUser) {
          navigate("/login");
          return;
        }

        const user = JSON.parse(storedUser);

        if (user.role !== "candidate") {
          navigate("/login");
          return;
        }

        setUserName(user.name || "Candidate");
        setUserEmail(user.email || "");

        try {
          const result = await apiRequest(
            "/candidates/profile",
            "GET",
            undefined,
            token
          );

          const candidateProfile = result.profile;

          if (candidateProfile) {
            setProfileExists(true);

            setProfile({
              education: candidateProfile.education || "",
              experience:
                candidateProfile.experience != null
                  ? String(candidateProfile.experience)
                  : "",
              skills: Array.isArray(candidateProfile.skills)
                ? candidateProfile.skills.join(", ")
                : "",
              preferredTechnologies: Array.isArray(
                candidateProfile.preferredTechnologies
              )
                ? candidateProfile.preferredTechnologies.join(", ")
                : "",
              bio: candidateProfile.bio || "",
            });

            if (candidateProfile.user) {
              setUserName(candidateProfile.user.name || user.name || "Candidate");
              setUserEmail(candidateProfile.user.email || user.email || "");
            }
          }
        } catch (err) {
          // A 404 means the candidate has not created a profile yet.
          if (
            err instanceof Error &&
            !err.message.toLowerCase().includes("not found")
          ) {
            throw err;
          }
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load candidate profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const payload = {
        education: profile.education.trim(),
        experience: Number(profile.experience),
        skills: profile.skills
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        preferredTechnologies: profile.preferredTechnologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        bio: profile.bio.trim(),
      };

      if (!payload.education || profile.experience.trim() === "") {
        setError("Please enter your education and experience.");
        return;
      }

      if (!Number.isFinite(payload.experience) || payload.experience < 0) {
        setError("Please enter a valid experience value.");
        return;
      }

      const result = await apiRequest(
        "/candidates/profile",
        profileExists ? "PUT" : "POST",
        payload,
        token
      );

      setProfileExists(true);
      setSuccess(
        result.message || "Your profile has been saved successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("mockmateToken");
    sessionStorage.removeItem("mockmateUser");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B18] text-white flex items-center justify-center">
        Loading your profile...
      </div>
    );
  }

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
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>

          <button
            onClick={() => navigate("/interviewers")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <Search size={20} />
            Find Interviewers
          </button>

          <button
            onClick={() => navigate("/candidate/bookings")}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <CalendarDays size={20} />
            My Bookings
          </button>

          <button className="w-full flex items-center gap-3 p-3 rounded-xl bg-violet-600">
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

        <button
          onClick={() => navigate("/candidate/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="mb-8">
          <p className="text-violet-400 text-sm font-semibold">
            CANDIDATE ACCOUNT
          </p>

          <h2 className="text-3xl font-bold mt-2">
            My Profile
          </h2>

          <p className="text-gray-400 mt-2">
            Manage your personal and professional information.
          </p>
        </div>

        {/* Basic Information */}
        <div className="bg-[#111629] border border-white/10 rounded-2xl p-6 md:p-8 mb-7">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-2xl font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div>
              <h3 className="text-xl font-bold">{userName}</h3>
              <p className="text-gray-400 text-sm">{userEmail}</p>
              <span className="text-xs text-violet-400 mt-1 inline-block">
                Candidate
              </span>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSave}>
          <div className="bg-[#111629] border border-white/10 rounded-2xl p-6 md:p-8">

            <h3 className="text-xl font-bold mb-7">
              Professional Information
            </h3>

            <div className="space-y-6">

              {/* Education */}
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Education
                </label>

                <input
                  type="text"
                  name="education"
                  value={profile.education}
                  onChange={handleChange}
                  placeholder="e.g. B.Tech in Computer Science"
                  className="w-full bg-[#080B18] border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-violet-500"
                />
              </div>

              {/* Experience */}
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Experience (Years)
                </label>

                <input
                  type="number"
                  name="experience"
                  min="0"
                  step="0.5"
                  value={profile.experience}
                  onChange={handleChange}
                  placeholder="e.g. 1"
                  className="w-full bg-[#080B18] border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-violet-500"
                />
              </div>

              {/* Skills */}
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Skills
                </label>

                <input
                  type="text"
                  name="skills"
                  value={profile.skills}
                  onChange={handleChange}
                  placeholder="e.g. JavaScript, React, Node.js"
                  className="w-full bg-[#080B18] border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-violet-500"
                />

                <p className="text-gray-500 text-xs mt-2">
                  Separate multiple skills with commas.
                </p>
              </div>

              {/* Preferred Technologies */}
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Preferred Technologies
                </label>

                <input
                  type="text"
                  name="preferredTechnologies"
                  value={profile.preferredTechnologies}
                  onChange={handleChange}
                  placeholder="e.g. AWS, Docker, Kubernetes"
                  className="w-full bg-[#080B18] border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-violet-500"
                />

                <p className="text-gray-500 text-xs mt-2">
                  Separate multiple technologies with commas.
                </p>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  About Me
                </label>

                <textarea
                  name="bio"
                  value={profile.bio}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Tell interviewers about your background and career goals..."
                  className="w-full bg-[#080B18] border border-white/10 rounded-xl px-4 py-4 outline-none focus:border-violet-500 resize-none"
                />
              </div>

            </div>

            {/* Messages */}
            {error && (
              <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
                {error}
              </div>
            )}

            {success && (
              <div className="mt-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 flex items-center gap-2">
                <CheckCircle2 size={20} />
                {success}
              </div>
            )}

            {/* Save Button */}
            <div className="mt-8 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-7 py-4 rounded-xl font-semibold transition"
              >
                <Save size={18} />
                {saving ? "Saving..." : profileExists ? "Update Profile" : "Create Profile"}
              </button>
            </div>

          </div>
        </form>

      </main>
    </div>
  );
}

export default CandidateProfile;
