
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Briefcase,
  Clock,
  CalendarDays,
  Video,
  LogOut,
  CheckCircle2,
} from "lucide-react";

import { apiRequest } from "../services/api";

type AvailabilitySlot = {
  _id?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  isBooked?: boolean;
};

type Interviewer = {
  _id: string;
  user?: {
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
  bio?: string;
  availability?: AvailabilitySlot[];
};

function InterviewerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interviewer, setInterviewer] = useState<Interviewer | null>(null);
  const [loading, setLoading] = useState(true);

  const [bookingLoading, setBookingLoading] = useState<string | null>(null);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  const [error, setError] = useState("");

  // Fetch interviewer profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (!id) {
          throw new Error("Interviewer ID is missing.");
        }

        const result = await apiRequest(
          `/interviewers/${id}`,
          "GET"
        );

        setInterviewer(
          result.interviewer || result.data || result
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load interviewer profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  // Book interview
  const handleBookInterview = async (slotId: string) => {
    try {
      setBookingLoading(slotId);
      setBookingMessage("");
      setBookingError("");

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        navigate("/login");
        return;
      }

      if (!interviewer) {
        throw new Error("Interviewer profile not found.");
      }

      const result = await apiRequest(
        "/bookings",
        "POST",
        {
          interviewerProfileId: interviewer._id,
          slotId: slotId,
        },
        token
      );

      setBookingMessage(
        result.message || "Interview booked successfully!"
      );

      // Mark selected slot as booked in the UI
      setInterviewer((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          availability: previous.availability?.map((slot) =>
            slot._id === slotId
              ? { ...slot, isBooked: true }
              : slot
          ),
        };
      });

    } catch (err) {
      setBookingError(
        err instanceof Error
          ? err.message
          : "Unable to book interview."
      );
    } finally {
      setBookingLoading(null);
    }
  };

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("mockmateToken");
    sessionStorage.removeItem("mockmateUser");
    navigate("/login");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#080B18] text-white flex items-center justify-center">
        Loading interviewer profile...
      </div>
    );
  }

  // Error state
  if (error || !interviewer) {
    return (
      <div className="min-h-screen bg-[#080B18] text-white flex flex-col items-center justify-center p-6">
        <p className="text-red-400 mb-5">
          {error || "Interviewer not found."}
        </p>

        <button
          onClick={() => navigate("/interviewers")}
          className="bg-violet-600 px-5 py-3 rounded-xl"
        >
          Back to Interviewers
        </button>
      </div>
    );
  }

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

  const availableSlots = (
    interviewer.availability || []
  ).filter((slot) => !slot.isBooked);

  return (
    <div className="min-h-screen bg-[#080B18] text-white">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-white/10 bg-[#111629]">

        <div className="flex items-center gap-3">
          <Video className="text-violet-400" size={28} />
          <h1 className="text-xl font-bold">
            MockMate
          </h1>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-gray-400 hover:text-red-400"
        >
          <LogOut size={18} />
          Logout
        </button>

      </nav>

      <main className="max-w-5xl mx-auto p-6 md:p-10">

        {/* Back Button */}
        <button
          onClick={() => navigate("/interviewers")}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Interviewers
        </button>

        {/* Booking Success Message */}
        {bookingMessage && (
          <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 flex items-center gap-3">
            <CheckCircle2 size={22} />
            {bookingMessage}
          </div>
        )}

        {/* Booking Error Message */}
        {bookingError && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
            {bookingError}
          </div>
        )}

        {/* Profile Card */}
        <section className="bg-[#111629] border border-white/10 rounded-3xl p-7 md:p-10">

          <div className="flex flex-col sm:flex-row gap-6 items-start">

            {/* Profile Avatar */}
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-4xl font-bold">
              {name.charAt(0).toUpperCase()}
            </div>

            {/* Interviewer Information */}
            <div className="flex-1">

              <h2 className="text-3xl font-bold">
                {name}
              </h2>

              <p className="text-violet-400 mt-2">
                {interviewer.currentRole || "Professional"}
              </p>

              <div className="flex flex-wrap gap-5 mt-4 text-gray-400 text-sm">

                <span className="flex items-center gap-2">
                  <Briefcase size={16} />
                  {interviewer.company || "Company not specified"}
                </span>

                <span className="flex items-center gap-2">
                  <Clock size={16} />
                  {interviewer.experience ?? "Not specified"} years experience
                </span>

              </div>

            </div>

            {/* Hourly Rate */}
            <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl p-4">

              <p className="text-gray-400 text-sm">
                Hourly Rate
              </p>

              <p className="text-2xl font-bold text-violet-300">
                {interviewer.hourlyRate != null
                  ? `₹${interviewer.hourlyRate}`
                  : "Not specified"}
              </p>

            </div>

          </div>

          {/* About */}
          <div className="mt-10 border-t border-white/10 pt-7">

            <h3 className="text-xl font-semibold mb-3">
              About
            </h3>

            <p className="text-gray-400 leading-7">
              {interviewer.bio ||
                "No professional bio has been added yet."}
            </p>

          </div>

          {/* Skills */}
          <div className="mt-8">

            <h3 className="text-xl font-semibold mb-4">
              Skills & Expertise
            </h3>

            <div className="flex flex-wrap gap-3">

              {skills.length > 0 ? (
                skills.map((skill) => (
                  <span
                    key={skill}
                    className="bg-violet-500/10 border border-violet-500/20 text-violet-300 px-4 py-2 rounded-lg text-sm"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-gray-500">
                  No skills added.
                </p>
              )}

            </div>

          </div>

        </section>

        {/* Availability Section */}
        <section className="mt-10">

          <h3 className="text-2xl font-bold mb-2">
            Available Interview Slots
          </h3>

          <p className="text-gray-400 mb-6">
            Select a suitable time and book your mock interview.
          </p>

          {availableSlots.length === 0 ? (

            <div className="bg-[#111629] border border-white/10 rounded-2xl p-8 text-center">

              <CalendarDays
                size={36}
                className="mx-auto text-gray-500 mb-4"
              />

              <p className="text-gray-300 font-semibold">
                No available slots right now
              </p>

              <p className="text-gray-500 text-sm mt-2">
                Please check again later.
              </p>

            </div>

          ) : (

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">

              {availableSlots.map((slot, index) => (

                <div
                  key={slot._id || index}
                  className="bg-[#111629] border border-white/10 rounded-2xl p-5"
                >

                  <div className="flex items-center gap-2 text-violet-400 mb-4">
                    <CalendarDays size={18} />
                    <span className="font-semibold">
                      Available Slot
                    </span>
                  </div>

                  <p className="text-white font-semibold">
                    {slot.date
                      ? new Date(slot.date).toLocaleDateString()
                      : "Date not specified"}
                  </p>

                  <p className="text-gray-400 text-sm mt-2">
                    {slot.startTime} - {slot.endTime}
                  </p>

                  <p className="text-green-400 text-xs mt-4">
                    Available for booking
                  </p>

                  {/* Book Interview Button */}
                  <button
                    onClick={() => {
                      if (slot._id) {
                        handleBookInterview(slot._id);
                      }
                    }}
                    disabled={
                      !slot._id || bookingLoading !== null
                    }
                    className="w-full mt-5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-xl font-semibold transition"
                  >
                    {bookingLoading === slot._id
                      ? "Booking..."
                      : "Book Interview"}
                  </button>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default InterviewerProfile;
