
import { useCallback, useEffect, useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  Lock,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import { apiRequest } from "../services/api";

type AdminProfile = {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt?: string;
};

export default function AdminSettings() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = () => {
    const token = sessionStorage.getItem("mockmateToken");

    if (!token) {
      throw new Error("Your session has expired. Please log in again.");
    }

    return token;
  };

  // ======================================
  // LOAD ADMIN PROFILE
  // ======================================

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const result = await apiRequest(
        "/auth/admin/profile",
        "GET",
        undefined,
        token
      );

      const user = result.user;

      setProfile(user);
      setName(user.name || "");
      setEmail(user.email || "");

      // Keep the displayed Admin details synchronized.
      sessionStorage.setItem(
        "mockmateUser",
        JSON.stringify({
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        })
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Admin profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // ======================================
  // UPDATE ADMIN PROFILE
  // ======================================

  const handleProfileUpdate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSavingProfile(true);
      setError("");
      setSuccess("");

      if (!name.trim() || !email.trim()) {
        throw new Error("Name and email are required.");
      }

      const token = getToken();

      const result = await apiRequest(
        "/auth/admin/profile",
        "PUT",
        {
          name: name.trim(),
          email: email.trim(),
        },
        token
      );

      const updatedUser = result.user;

      setProfile(updatedUser);
      setName(updatedUser.name);
      setEmail(updatedUser.email);

      sessionStorage.setItem(
        "mockmateUser",
        JSON.stringify({
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
        })
      );

      setSuccess(result.message || "Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // ======================================
  // CHANGE ADMIN PASSWORD
  // ======================================

  const handlePasswordChange = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setChangingPassword(true);
      setError("");
      setSuccess("");

      if (
        !currentPassword ||
        !newPassword ||
        !confirmPassword
      ) {
        throw new Error("Please fill in all password fields.");
      }

      if (newPassword.length < 8) {
        throw new Error(
          "New password must contain at least 8 characters."
        );
      }

      if (newPassword !== confirmPassword) {
        throw new Error(
          "New password and confirmation do not match."
        );
      }

      const token = getToken();

      const result = await apiRequest(
        "/auth/admin/change-password",
        "PUT",
        {
          currentPassword,
          newPassword,
          confirmPassword,
        },
        token
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setSuccess(
        result.message ||
          "Password changed successfully. Please log in again."
      );

      // The current token is not explicitly invalidated by the backend.
      // Log out after password change so the Admin signs in again.
      sessionStorage.removeItem("mockmateToken");
      sessionStorage.removeItem("mockmateUser");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#080812] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500";

  const labelClass =
    "flex items-center gap-2 text-sm font-medium text-gray-300";

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#080812] text-white">
        <div className="text-center">
          <RefreshCw
            className="mx-auto mb-3 animate-spin text-violet-400"
            size={30}
          />
          <p className="text-sm text-gray-400">
            Loading account settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080812] p-4 text-white md:p-8">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* HEADER */}

        <div>
          <p className="text-sm text-violet-400">
            Administration
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Account Settings
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Manage your Admin profile and account security.
          </p>
        </div>

        {/* ALERTS */}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
            <CheckCircle2 size={19} />
            <span>{success}</span>
          </div>
        )}

        {/* ADMIN PROFILE */}

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 md:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/10 p-3">
              <User className="text-violet-400" size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                Admin Profile
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Update your personal account information.
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-6">
            <div>
              <label className={labelClass}>
                <User size={16} className="text-violet-400" />
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                <Mail size={16} className="text-violet-400" />
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                className={inputClass}
                required
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <p className="text-xs text-gray-500">
                Your updated details will be saved to your account.
              </p>

              <button
                type="submit"
                disabled={savingProfile}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
              >
                {savingProfile ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </section>

        {/* PASSWORD SETTINGS */}

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 md:p-8">
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/10 p-3">
              <Lock className="text-violet-400" size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                Change Password
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Verify your current password before setting a new one.
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-5">

            {/* CURRENT PASSWORD */}

            <div>
              <label className={labelClass}>
                <KeyRound size={16} className="text-violet-400" />
                Current Password
              </label>

              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(event) =>
                    setCurrentPassword(event.target.value)
                  }
                  placeholder="Enter current password"
                  className={`${inputClass} pr-12`}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  aria-label="Toggle current password visibility"
                >
                  {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* NEW PASSWORD */}

            <div>
              <label className={labelClass}>
                <Lock size={16} className="text-violet-400" />
                New Password
              </label>

              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) =>
                    setNewPassword(event.target.value)
                  }
                  placeholder="Enter new password"
                  className={`${inputClass} pr-12`}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  aria-label="Toggle new password visibility"
                >
                  {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Minimum 8 characters.
              </p>
            </div>

            {/* CONFIRM PASSWORD */}

            <div>
              <label className={labelClass}>
                <Lock size={16} className="text-violet-400" />
                Confirm New Password
              </label>

              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Confirm new password"
                  className={`${inputClass} pr-12`}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <p className="max-w-md text-xs text-gray-500">
                After changing your password, you will be logged out and
                need to sign in again.
              </p>

              <button
                type="submit"
                disabled={changingPassword}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
              >
                {changingPassword ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Lock size={17} />
                )}
                {changingPassword ? "Updating..." : "Change Password"}
              </button>
            </div>
          </form>
        </section>

        {/* ACCOUNT INFORMATION */}

        <section className="rounded-2xl border border-white/10 bg-white/5 p-6 md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/10 p-3">
              <ShieldCheck className="text-violet-400" size={22} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                Account Information
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Your current account access details.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#080812] p-5">
              <p className="text-sm text-gray-500">
                Account Role
              </p>

              <div className="mt-3 flex items-center gap-2">
                <ShieldCheck className="text-violet-400" size={19} />
                <span className="font-semibold capitalize">
                  {profile?.role || "Admin"}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#080812] p-5">
              <p className="text-sm text-gray-500">
                Account Status
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    profile?.isActive ? "bg-green-400" : "bg-red-400"
                  }`}
                />
                <span
                  className={`font-semibold ${
                    profile?.isActive
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {profile?.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#080812] p-5 sm:col-span-2">
              <p className="text-sm text-gray-500">
                Account Created
              </p>

              <p className="mt-3 font-semibold text-white">
                {profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )
                  : "Not available"}
              </p>
            </div>
          </div>
        </section>

        {/* REFRESH */}

        <div className="flex justify-end">
          <button
            onClick={fetchProfile}
            className="flex items-center gap-2 text-sm text-gray-400 transition hover:text-violet-400"
          >
            <RefreshCw size={15} />
            Refresh account information
          </button>
        </div>
      </div>
    </div>
  );
}
