
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MessageSquare,
  Star,
  Send,
  Loader2,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { apiRequest } from "../services/api";

interface Booking {
  _id: string;
  candidate?: {
    name?: string;
    email?: string;
  };
  scheduledAt: string;
  startTime: string;
  endTime: string;
  status: string;
}

const InterviewerFeedback = () => {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState("");
  const [overallRating, setOverallRating] = useState(5);
  const [technicalRating, setTechnicalRating] = useState(5);
  const [problemSolvingRating, setProblemSolvingRating] = useState(5);
  const [strengths, setStrengths] = useState("");
  const [areasForImprovement, setAreasForImprovement] = useState("");
  const [comments, setComments] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchCompletedBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("mockmateToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const result = await apiRequest(
        "/interviewer-bookings",
        "GET",
        undefined,
        token
      );

      const allBookings: Booking[] = result.bookings || [];

      setBookings(
        allBookings.filter(
          (booking) => booking.status === "completed"
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load completed interviews."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchCompletedBookings();
  }, [fetchCompletedBookings]);

  const submitFeedback = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!selectedBooking) {
      setError("Please select an interview.");
      return;
    }

    if (!strengths.trim() || !areasForImprovement.trim()) {
      setError("Please complete strengths and areas for improvement.");
      return;
    }

    const token = sessionStorage.getItem("mockMateToken");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setSubmitting(true);

      const result = await apiRequest(
        "/feedback",
        "POST",
        {
          bookingId: selectedBooking,
          overallRating,
          technicalRating,
          problemSolvingRating,
          strengths: strengths.trim(),
          areasForImprovement: areasForImprovement.trim(),
          comments: comments.trim(),
        },
        token
      );

      setMessage(
        result.message || "Feedback submitted successfully!"
      );

      setBookings((previous) =>
        previous.filter(
          (booking) => booking._id !== selectedBooking
        )
      );

      setSelectedBooking("");
      setOverallRating(5);
      setTechnicalRating(5);
      setProblemSolvingRating(5);
      setStrengths("");
      setAreasForImprovement("");
      setComments("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit feedback."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const RatingInput = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: number;
    onChange: (rating: number) => void;
  }) => (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label}
      </label>

      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => onChange(rating)}
            aria-label={`${rating} out of 5`}
            className="transition-transform hover:scale-110"
          >
            <Star
              size={27}
              className={
                rating <= value
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }
            />
          </button>
        ))}

        <span className="ml-2 text-sm font-medium text-gray-600">
          {value}/5
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-4xl mx-auto">

        <button
          onClick={() => navigate("/interviewer/dashboard")}
          className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 mb-6"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-100 p-3 rounded-xl">
              <MessageSquare className="text-indigo-600" size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Candidate Feedback
              </h1>
              <p className="text-gray-500 text-sm">
                Share structured feedback after completed interviews.
              </p>
            </div>
          </div>

          <button
            onClick={fetchCompletedBookings}
            disabled={loading}
            className="flex items-center gap-2 border border-gray-300 bg-white px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {message && (
          <div className="mb-5 rounded-lg bg-green-50 border border-green-200 p-4 text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-indigo-600" size={30} />
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
            <MessageSquare
              className="mx-auto text-gray-300 mb-4"
              size={42}
            />
            <h2 className="text-lg font-semibold text-gray-800">
              No completed interviews
            </h2>
            <p className="text-gray-500 mt-2">
              Completed interviews will appear here when they are ready for feedback.
            </p>
          </div>
        ) : (
          <form
            onSubmit={submitFeedback}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8 space-y-6"
          >
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select completed interview
              </label>

              <select
                value={selectedBooking}
                onChange={(e) => setSelectedBooking(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Choose a candidate</option>

                {bookings.map((booking) => (
                  <option key={booking._id} value={booking._id}>
                    {booking.candidate?.name || "Candidate"} —{" "}
                    {new Date(booking.scheduledAt).toLocaleDateString()} (
                    {booking.startTime} - {booking.endTime})
                  </option>
                ))}
              </select>
            </div>

            <div className="border-t border-gray-100 pt-5 space-y-5">
              <h2 className="font-semibold text-gray-900">
                Interview Ratings
              </h2>

              <RatingInput
                label="Overall Performance"
                value={overallRating}
                onChange={setOverallRating}
              />

              <RatingInput
                label="Technical Knowledge"
                value={technicalRating}
                onChange={setTechnicalRating}
              />

              <RatingInput
                label="Problem-Solving Skills"
                value={problemSolvingRating}
                onChange={setProblemSolvingRating}
              />
            </div>

            <div className="border-t border-gray-100 pt-5 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Strengths
                </label>
                <textarea
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  required
                  rows={3}
                  placeholder="What did the candidate do well?"
                  className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Areas for Improvement
                </label>
                <textarea
                  value={areasForImprovement}
                  onChange={(e) => setAreasForImprovement(e.target.value)}
                  required
                  rows={3}
                  placeholder="What can the candidate improve?"
                  className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Additional Comments (Optional)
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows={3}
                  placeholder="Any additional suggestions..."
                  className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Submitting...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Submit Feedback
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default InterviewerFeedback;
