
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle,
  Lock,
} from "lucide-react";

import { apiRequest } from "../services/api";

interface AvailabilitySlot {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

function InterviewerAvailability() {
  const navigate = useNavigate();

  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [approvalStatus, setApprovalStatus] = useState("");

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = sessionStorage.getItem("mockmateToken");

  const today = new Date();
  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const fetchAvailability = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/login");
        return;
      }

      const result = await apiRequest(
        "/availability",
        "GET",
        undefined,
        token
      );

      setSlots(result.availability || []);
      setApprovalStatus(result.approvalStatus || "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load availability"
      );
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const handleAddAvailability = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (approvalStatus !== "approved") {
      setError("Your profile must be approved before adding availability.");
      return;
    }

    if (date < minDate) {
      setError("Please select today or a future date.");
      return;
    }

    if (endTime <= startTime) {
      setError("End time must be later than start time.");
      return;
    }

    try {
      setSaving(true);

      const result = await apiRequest(
        "/availability",
        "POST",
        { date, startTime, endTime },
        token || undefined
      );

      setSuccess(result.message || "Availability added successfully.");

      setDate("");
      setStartTime("");
      setEndTime("");

      await fetchAvailability();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to add availability"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slotId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this availability slot?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(slotId);
      setError("");
      setSuccess("");

      const result = await apiRequest(
        `/availability/${slotId}`,
        "DELETE",
        undefined,
        token || undefined
      );

      setSuccess(result.message || "Availability deleted successfully.");

      await fetchAvailability();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete availability"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const sortedSlots = [...slots].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const availableSlots = sortedSlots.filter((slot) => !slot.isBooked);
  const bookedSlots = sortedSlots.filter((slot) => slot.isBooked);

  return (
    <div className="min-h-screen bg-[#080B18] text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">

        <div className="mb-10">
          <button
            onClick={() => navigate("/interviewer/dashboard")}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-5"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <h1 className="text-3xl font-bold">Manage Availability</h1>

          <p className="text-gray-400 mt-2">
            Set your available dates and time slots for mock interviews.
          </p>
        </div>

        {/* Approval Status */}
        <div className="mb-6 bg-[#11182D] border border-white/10 rounded-xl p-4 flex items-center justify-between">
          <span className="text-gray-300">
            Interviewer Profile Status
          </span>

          <span className={`capitalize font-medium ${
            approvalStatus === "approved"
              ? "text-green-400"
              : approvalStatus === "rejected"
              ? "text-red-400"
              : "text-yellow-400"
          }`}>
            {approvalStatus || "Not available"}
          </span>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-xl mb-6">
            {success}
          </div>
        )}

        {/* Add Availability */}
        <div className="bg-[#11182D] border border-white/10 rounded-2xl p-6 md:p-8 mb-10">

          <div className="flex items-center gap-3 mb-6">
            <div className="bg-indigo-500/10 p-3 rounded-xl">
              <Plus className="text-indigo-400" size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">Add Availability</h2>
              <p className="text-gray-400 text-sm mt-1">
                Create a new interview time slot.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddAvailability}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Select Date
                </label>
                <input
                  type="date"
                  min={minDate}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full bg-[#080B18] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  className="w-full bg-[#080B18] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  End Time
                </label>
                <input
                  type="time"
                  min={startTime || undefined}
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                  className="w-full bg-[#080B18] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || approvalStatus !== "approved"}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-6 py-3 rounded-xl font-medium"
            >
              <Plus size={18} />
              {saving ? "Adding..." : "Add Time Slot"}
            </button>

            {approvalStatus !== "approved" && (
              <p className="text-yellow-400 text-sm mt-3">
                Your profile must be approved before adding availability.
              </p>
            )}
          </form>
        </div>

        {/* Slot Statistics */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-[#11182D] border border-white/10 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Available Slots</p>
            <h2 className="text-3xl font-bold mt-2">
              {availableSlots.length}
            </h2>
          </div>

          <div className="bg-[#11182D] border border-white/10 rounded-xl p-5">
            <p className="text-gray-400 text-sm">Booked Slots</p>
            <h2 className="text-3xl font-bold mt-2">
              {bookedSlots.length}
            </h2>
          </div>
        </div>

        {/* Availability List */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold">My Availability Slots</h2>
            <p className="text-gray-400 text-sm mt-1">
              {slots.length} total slot(s)
            </p>
          </div>

          <button
            onClick={fetchAvailability}
            disabled={loading}
            className="flex items-center gap-2 text-gray-400 hover:text-white"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-gray-400">Loading availability...</p>
        ) : slots.length === 0 ? (
          <div className="bg-[#11182D] border border-white/10 rounded-2xl p-10 text-center">
            <CalendarDays size={40} className="mx-auto text-gray-500 mb-4" />
            <h3 className="font-semibold text-lg">No Availability Added</h3>
            <p className="text-gray-400 text-sm mt-2">
              Add your first available interview slot above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedSlots.map((slot) => (
              <div
                key={slot._id}
                className="bg-[#11182D] border border-white/10 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-white font-medium">
                    <CalendarDays size={18} className="text-indigo-400" />
                    {formatDate(slot.date)}
                  </div>

                  <p className="flex items-center gap-2 text-gray-400 text-sm mt-3">
                    <Clock size={16} />
                    {slot.startTime} - {slot.endTime}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {slot.isBooked ? (
                    <span className="flex items-center gap-2 text-yellow-400 text-sm">
                      <Lock size={16} />
                      Booked
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 text-green-400 text-sm">
                      <CheckCircle size={16} />
                      Available
                    </span>
                  )}

                  <button
                    onClick={() => handleDelete(slot._id)}
                    disabled={slot.isBooked || deletingId === slot._id}
                    title={
                      slot.isBooked
                        ? "Booked slots cannot be deleted"
                        : "Delete availability"
                    }
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default InterviewerAvailability;
