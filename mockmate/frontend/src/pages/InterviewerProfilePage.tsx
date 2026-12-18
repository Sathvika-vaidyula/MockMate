
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Briefcase,
  Building2,
  Code,
  Save,
  DollarSign,
  Clock,
} from "lucide-react";

import { apiRequest } from "../services/api";

interface Profile {
  currentRole: string;
  company: string;
  experience: number;
  skills: string[];
  expertise: string[];
  hourlyRate: number;
  approvalStatus: string;
}

function InterviewerProfilePage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<Profile>({
    currentRole: "",
    company: "",
    experience: 0,
    skills: [],
    expertise: [],
    hourlyRate: 0,
    approvalStatus: "",
  });

  const [skillsInput, setSkillsInput] = useState("");
  const [expertiseInput, setExpertiseInput] = useState("");

  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = sessionStorage.getItem("mockmateToken");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!token) {
          navigate("/login");
          return;
        }

        const result = await apiRequest(
          "/interviewers/profile",
          "GET",
          undefined,
          token
        );

        const data = result.profile;

        setProfile({
          currentRole: data.currentRole || "",
          company: data.company || "",
          experience: data.experience || 0,
          skills: data.skills || [],
          expertise: data.expertise || [],
          hourlyRate: data.hourlyRate || 0,
          approvalStatus: data.approvalStatus || "pending",
        });

        setSkillsInput((data.skills || []).join(", "));
        setExpertiseInput((data.expertise || []).join(", "));

        setProfileExists(true);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "";

        if (message.toLowerCase().includes("not found")) {
          setProfileExists(false);
        } else {
          setError(message || "Unable to load profile");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, navigate]);

  const handleChange = (
    field: keyof Profile,
    value: string | number
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const skills = skillsInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const expertise = expertiseInput
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      if (skills.length === 0) {
        setError("Please enter at least one technical skill.");
        return;
      }

      const payload = {
        currentRole: profile.currentRole,
        company: profile.company,
        experience: Number(profile.experience),
        skills,
        expertise,
        hourlyRate: Number(profile.hourlyRate),
      };

      const result = await apiRequest(
        "/interviewers/profile",
        profileExists ? "PUT" : "POST",
        payload,
        token || undefined
      );

      const data = result.profile;

      setProfile({
        ...payload,
        approvalStatus: data.approvalStatus || "pending",
      });

      setProfileExists(true);
      setSuccess(result.message || "Profile saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save profile"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B18] text-white flex items-center justify-center">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080B18] text-white p-6 md:p-10">
      <div className="max-w-4xl mx-auto">

        <button
          onClick={() => navigate("/interviewer/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold">
          My Interviewer Profile
        </h1>

        <p className="text-gray-400 mt-2 mb-8">
          Manage your professional details and expertise.
        </p>

        {profileExists && (
          <div className="bg-[#11182D] border border-white/10 rounded-xl p-4 mb-6 flex justify-between items-center">
            <span className="text-gray-300">
              Profile Approval Status
            </span>

            <span className={`capitalize font-semibold ${
              profile.approvalStatus === "approved"
                ? "text-green-400"
                : profile.approvalStatus === "rejected"
                ? "text-red-400"
                : "text-yellow-400"
            }`}>
              {profile.approvalStatus || "Pending"}
            </span>
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-5">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl mb-5">
            {success}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="bg-[#11182D] border border-white/10 rounded-2xl p-6 md:p-8 space-y-6"
        >

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Current Professional Role
            </label>

            <div className="relative">
              <Briefcase
                className="absolute left-3 top-3.5 text-gray-500"
                size={18}
              />

              <input
                required
                value={profile.currentRole}
                onChange={(e) =>
                  handleChange("currentRole", e.target.value)
                }
                placeholder="e.g. Senior Software Engineer"
                className="w-full bg-[#080B18] border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Current Company
            </label>

            <div className="relative">
              <Building2
                className="absolute left-3 top-3.5 text-gray-500"
                size={18}
              />

              <input
                required
                value={profile.company}
                onChange={(e) =>
                  handleChange("company", e.target.value)
                }
                placeholder="e.g. Google"
                className="w-full bg-[#080B18] border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Years of Experience
            </label>

            <div className="relative">
              <Clock
                className="absolute left-3 top-3.5 text-gray-500"
                size={18}
              />

              <input
                type="number"
                min="0"
                required
                value={profile.experience}
                onChange={(e) =>
                  handleChange("experience", Number(e.target.value))
                }
                className="w-full bg-[#080B18] border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Technical Skills
            </label>

            <div className="relative">
              <Code
                className="absolute left-3 top-3.5 text-gray-500"
                size={18}
              />

              <input
                required
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="JavaScript, React, Node.js, AWS"
                className="w-full bg-[#080B18] border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-indigo-500"
              />
            </div>

            <p className="text-gray-500 text-xs mt-2">
              Separate skills with commas.
            </p>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Areas of Expertise
            </label>

            <input
              value={expertiseInput}
              onChange={(e) => setExpertiseInput(e.target.value)}
              placeholder="System Design, Cloud Architecture, DSA"
              className="w-full bg-[#080B18] border border-white/10 rounded-xl p-3 outline-none focus:border-indigo-500"
            />

            <p className="text-gray-500 text-xs mt-2">
              Separate expertise areas with commas.
            </p>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Hourly Interview Rate
            </label>

            <div className="relative">
              <DollarSign
                className="absolute left-3 top-3.5 text-gray-500"
                size={18}
              />

              <input
                type="number"
                min="0"
                required
                value={profile.hourlyRate}
                onChange={(e) =>
                  handleChange("hourlyRate", Number(e.target.value))
                }
                className="w-full bg-[#080B18] border border-white/10 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-6 py-3 rounded-xl font-medium"
          >
            <Save size={18} />
            {saving
              ? "Saving..."
              : profileExists
              ? "Update Profile"
              : "Create Profile"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default InterviewerProfilePage;
