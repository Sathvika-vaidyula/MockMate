
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  Mail,
  Lock,
  ArrowRight,
  Video,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";

import { apiRequest } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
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

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await apiRequest("/auth/login", "POST", {
        email: formData.email.trim(),
        password: formData.password,
      });

      // Store authentication token
      sessionStorage.setItem("mockmateToken", result.token);

      // Store logged-in user details
      sessionStorage.setItem(
        "mockmateUser",
        JSON.stringify(result.user)
      );

      setSuccess("Login successful! Welcome to MockMate.");

      // Redirect based on user role
      if (result.user.role === "candidate") {
        navigate("/candidate/dashboard");
      } else if (result.user.role === "interviewer") {
        navigate("/interviewer/dashboard");
      } else {
        setError("Unsupported user role.");
      }

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#080B18] text-white flex items-center justify-center p-6 relative overflow-hidden">

      {/* Background Effects */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/20 blur-[140px] rounded-full" />

      <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/15 blur-[140px] rounded-full" />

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
            <Sparkles className="text-violet-400 mb-6" size={32} />

            <h1 className="text-5xl font-bold leading-tight">
              Welcome
              <span className="block text-violet-400">
                Back!
              </span>
            </h1>

            <p className="text-gray-300 mt-6 leading-8">
              Continue your interview preparation journey.
              Connect with experts, practice confidently,
              and move closer to your career goals.
            </p>

            <div className="mt-10 space-y-5">
              {[
                "Access your personalized dashboard",
                "Manage your interview sessions",
                "Track your learning progress",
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

        {/* RIGHT PANEL - LOGIN FORM */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="p-8 md:p-12 flex items-center"
        >
          <div className="max-w-md w-full mx-auto">

            {/* Heading */}
            <div className="mb-10">
              <p className="text-violet-400 text-sm font-semibold uppercase tracking-widest">
                Welcome Back
              </p>

              <h2 className="text-3xl font-bold mt-3">
                Login to MockMate
              </h2>

              <p className="text-gray-400 mt-2 text-sm">
                Enter your account details to continue.
              </p>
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
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Email */}
              <div>
                <label className="text-sm text-gray-300">
                  Email Address
                </label>

                <div className="flex items-center gap-3 mt-2 bg-[#080B18] border border-white/10 rounded-xl px-4 focus-within:border-violet-500 transition">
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
                <div className="flex justify-between items-center">
                  <label className="text-sm text-gray-300">
                    Password
                  </label>

                  <a
                    href="#"
                    className="text-xs text-violet-400 hover:text-violet-300"
                  >
                    Forgot password?
                  </a>
                </div>

                <div className="flex items-center gap-3 mt-2 bg-[#080B18] border border-white/10 rounded-xl px-4 focus-within:border-violet-500 transition">
                  <Lock size={18} className="text-gray-500" />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className="w-full bg-transparent py-4 outline-none text-white placeholder:text-gray-600"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-500 hover:text-white"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="remember"
                  className="accent-violet-500"
                />
                <label htmlFor="remember" className="text-sm text-gray-400">
                  Remember me
                </label>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-60 disabled:cursor-not-allowed py-4 rounded-xl font-semibold transition hover:scale-[1.02]"
              >
                {loading ? "Logging in..." : "Login"}
                {!loading && <ArrowRight size={18} />}
              </button>

            </form>

            {/* Signup Link */}
            <p className="text-center text-gray-400 text-sm mt-8">
              Don't have an account?{" "}
              <a
                href="/signup"
                className="text-violet-400 hover:text-violet-300 font-semibold"
              >
                Create Account
              </a>
            </p>

          </div>
        </motion.div>

      </div>
    </main>
  );
}

export default Login;
