
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { motion } from "motion/react";
import {
  UserRound,
  BriefcaseBusiness,
  Mail,
  Lock,
  User,
  ArrowRight,
  Video,
  CheckCircle2,
} from "lucide-react";

import { apiRequest } from "../services/api";

function Signup() {
  const [role, setRole] = useState<"candidate" | "interviewer">("candidate");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const result = await apiRequest("/auth/register", "POST", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: role,
      });

      setSuccess(result.message || "Account created successfully!");

      setFormData({
        name: "",
        email: "",
        password: "",
      });

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080B18] text-white flex items-center justify-center p-6 relative overflow-hidden">

      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-violet-600/20 blur-[140px] rounded-full" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-600/15 blur-[140px] rounded-full" />

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-[#111629] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">

        {/* LEFT PANEL */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-violet-700/30 to-indigo-900/30"
        >
          <div className="flex items-center gap-2">
            <Video size={30} className="text-violet-400" />
            <span className="text-2xl font-bold">MockMate</span>
          </div>

          <div>
            <h1 className="text-5xl font-bold leading-tight">
              Your Journey.
              <span className="block text-violet-400">
                Your Success.
              </span>
            </h1>

            <p className="text-gray-300 mt-6 leading-8">
              Connect with industry professionals, practice
              real-world interviews, and take your career
              to the next level.
            </p>

            <div className="mt-10 space-y-5">
              {[
                "Learn from industry professionals",
                "Practice real interview scenarios",
                "Receive personalized feedback",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-gray-300">
                  <CheckCircle2 className="text-violet-400" size={20} />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <p className="text-gray-500 text-sm">
            Practice Smarter. Interview Better. Get Hired.
          </p>
        </motion.div>

        {/* RIGHT PANEL - SIGNUP FORM */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="p-8 md:p-12"
        >
          <div className="max-w-md mx-auto">

            {/* Heading */}
            <div className="mb-8">
              <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest">
                Create Account
              </p>

              <h2 className="text-3xl font-bold mt-3">
                Join MockMate
              </h2>

              <p className="text-gray-400 mt-2 text-sm">
                Create your account and start your journey.
              </p>
            </div>

            {/* Role Selection */}
            <label className="text-sm text-gray-300 font-medium">
              I want to join as
            </label>

            <div className="grid grid-cols-2 gap-4 mt-3 mb-7">

              <button
                type="button"
                onClick={() => setRole("candidate")}
                className={`p-4 rounded-xl border flex flex-col items-center gap-3 transition ${
                  role === "candidate"
                    ? "border-violet-500 bg-violet-500/15 text-violet-300"
                    : "border-white/10 bg-white/[0.02] text-gray-400 hover:border-violet-500/50"
                }`}
              >
                <UserRound size={25} />
                <span className="font-medium text-sm">Candidate</span>
              </button>

              <button
                type="button"
                onClick={() => setRole("interviewer")}
                className={`p-4 rounded-xl border flex flex-col items-center gap-3 transition ${
                  role === "interviewer"
                    ? "border-violet-500 bg-violet-500/15 text-violet-300"
                    : "border-white/10 bg-white/[0.02] text-gray-400 hover:border-violet-500/50"
                }`}
              >
                <BriefcaseBusiness size={25} />
                <span className="font-medium text-sm">Interviewer</span>
              </button>

            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-5 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-5 p-3 rounded-xl border border-green-500/30 bg-green-500/10 text-green-400 text-sm">
                {success}
                <p className="mt-2">
                  You can now login using your registered credentials.
                </p>
              </div>
            )}

            {/* Signup Form */}
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Full Name */}
              <div>
                <label className="text-sm text-gray-300">
                  Full Name
                </label>

                <div className="flex items-center gap-3 mt-2 bg-[#080B18] border border-white/10 rounded-xl px-4">
                  <User size={18} className="text-gray-500" />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    className="w-full bg-transparent py-4 outline-none text-white placeholder:text-gray-600"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-sm text-gray-300">
                  Email Address
                </label>

                <div className="flex items-center gap-3 mt-2 bg-[#080B18] border border-white/10 rounded-xl px-4">
                  <Mail size={18} className="text-gray-500" />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    className="w-full bg-transparent py-4 outline-none text-white placeholder:text-gray-600"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-sm text-gray-300">
                  Password
                </label>

                <div className="flex items-center gap-3 mt-2 bg-[#080B18] border border-white/10 rounded-xl px-4">
                  <Lock size={18} className="text-gray-500" />

                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    minLength={8}
                    required
                    className="w-full bg-transparent py-4 outline-none text-white placeholder:text-gray-600"
                  />
                </div>

                <p className="text-xs text-gray-500 mt-2">
                  Use at least 8 characters.
                </p>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-60 disabled:cursor-not-allowed py-4 rounded-xl font-semibold transition hover:scale-[1.02]"
              >
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <ArrowRight size={18} />}
              </button>

            </form>

            {/* Login Link */}
            <p className="text-center text-gray-400 text-sm mt-7">
              Already have an account?{" "}
              <a
                href="/login"
                className="text-violet-400 hover:text-violet-300 font-semibold"
              >
                Login
              </a>
            </p>

          </div>
        </motion.div>

      </div>
    </main>
  );
}

export default Signup;
