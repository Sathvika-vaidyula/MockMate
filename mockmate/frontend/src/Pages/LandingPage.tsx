
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  PlayCircle,
  Sparkles,
  CheckCircle2,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import InterviewerCard from "../components/InterviewerCard";
import HowItWorks from "../components/HowItWorks";
import Features from "../components/Features";
import Footer from "../components/Footer";
import { apiRequest } from "../services/api";

interface Interviewer {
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
  rating?: number;
  approvalStatus?: string;
}

interface InterviewerCardData {
  id: string;
  name: string;
  role: string;
  company: string;
  experience: string;
  rating: string;
  skills: string[];
  initials: string;
}

function LandingPage() {
  const [interviewers, setInterviewers] = useState<
    InterviewerCardData[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH APPROVED INTERVIEWERS

  useEffect(() => {
    const fetchInterviewers = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await apiRequest(
          "/interviewers",
          "GET"
        );

        const profiles: Interviewer[] = Array.isArray(result)
          ? result
          : result.interviewers ||
            result.profiles ||
            result.data ||
            [];

        const approvedProfiles = profiles.filter(
          (profile) =>
            !profile.approvalStatus ||
            profile.approvalStatus === "approved"
        );

        const formattedInterviewers = approvedProfiles
          .filter((profile) => profile._id)
          .map((profile) => {
            const name =
              profile.user?.name ||
              profile.name ||
              "Interviewer";

            const initials = name
              .split(" ")
              .filter(Boolean)
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return {
              id: profile._id,
              name,
              role: profile.currentRole || "Professional",
              company: profile.company || "Industry Professional",
              experience: `${profile.experience ?? 0} Years`,
              rating:
                profile.rating !== undefined
                  ? profile.rating.toFixed(1)
                  : "New",
              skills: profile.skills || [],
              initials,
            };
          });

        setInterviewers(formattedInterviewers);
      } catch (err) {
        console.error("Failed to fetch interviewers:", err);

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

  return (
    <main className="min-h-screen overflow-hidden bg-[#080812] text-white">

      {/* NAVBAR */}

      <Navbar />

      {/* HERO SECTION */}

      <section className="relative flex min-h-[90vh] items-center justify-center px-6 pb-20 pt-32 text-center">

        <div className="absolute left-1/2 top-20 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px]" />

        <div className="absolute bottom-0 right-0 -z-0 h-72 w-72 rounded-full bg-blue-600/10 blur-[100px]" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 mx-auto max-w-5xl"
        >

          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-5 py-2 text-sm text-violet-300">
            <Sparkles size={16} />
            Your next career opportunity starts here
          </div>

          <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            Practice Smarter.
            <br />
            Interview Better.
            <br />
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              Get Hired.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-gray-400">
            Connect with experienced professionals, practise real-world
            interview questions, and receive meaningful feedback to move
            closer to your dream job.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/signup"
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-4 font-semibold transition hover:bg-violet-500"
            >
              Start Practising
              <ArrowRight size={18} />
            </Link>

            <a
              href="#how-it-works"
              className="flex items-center gap-2 rounded-xl border border-white/15 px-7 py-4 font-semibold text-gray-200 transition hover:bg-white/10"
            >
              <PlayCircle size={19} />
              How It Works
            </a>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-center gap-8 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="text-green-400" size={18} />
              Experienced Interviewers
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 className="text-green-400" size={18} />
              Flexible Scheduling
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 className="text-green-400" size={18} />
              Structured Feedback
            </div>
          </div>
        </motion.div>
      </section>

      {/* INTERVIEWERS SECTION */}

      <section id="interviewers" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-violet-400">
              Meet the experts
            </p>

            <h2 className="text-3xl font-bold md:text-5xl">
              Learn From Industry Professionals
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-gray-400">
              Get guidance from professionals who understand what companies
              expect from candidates.
            </p>
          </div>

          {/* LOADING */}

          {loading && (
            <div className="py-16 text-center text-gray-400">
              Loading interviewers...
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center text-red-400">
              {error}
            </div>
          )}

          {/* INTERVIEWER CARDS */}

          {!loading && !error && interviewers.length > 0 && (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {interviewers.slice(0, 6).map((interviewer, index) => (
                <motion.div
                  key={interviewer.id}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.15,
                  }}
                >
                  <InterviewerCard {...interviewer} />
                </motion.div>
              ))}
            </div>
          )}

          {/* NO INTERVIEWERS */}

          {!loading && !error && interviewers.length === 0 && (
            <div className="py-16 text-center">
              <p className="text-lg font-semibold text-gray-300">
                No interviewers available yet.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Please check back later.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}

      <HowItWorks />

      {/* FEATURES */}

      <Features />

      {/* CALL TO ACTION */}

      <section className="px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-5xl rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-600/20 to-blue-600/10 px-8 py-16 text-center"
        >
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/20">
            <Video size={28} className="text-violet-300" />
          </div>

          <h2 className="text-3xl font-bold md:text-5xl">
            Your Next Interview Starts Here
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-gray-400">
            Take the next step in your career. Connect with an expert and
            prepare with confidence.
          </p>

          <Link
            to="/signup"
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-4 font-semibold transition hover:bg-violet-500"
          >
            Create Your Account
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* FOOTER */}

      <Footer />
    </main>
  );
}

export default LandingPage;
