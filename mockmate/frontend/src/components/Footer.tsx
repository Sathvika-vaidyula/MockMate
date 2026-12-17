
import { motion } from "motion/react";
import {
  Video,
  ArrowUpRight,
  Heart,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#080B18] px-8 pb-8 pt-16 text-white md:px-16">

      <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">

        {/* BRAND */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Link to="/" className="flex items-center gap-2">
            <Video className="text-violet-400" size={28} />
            <span className="text-2xl font-bold">MockMate</span>
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
            Practice smarter, build confidence, and prepare for
            your next career opportunity with experienced professionals.
          </p>
        </motion.div>

        {/* PLATFORM */}
        <div>
          <h3 className="mb-6 font-semibold text-white">
            Platform
          </h3>

          <div className="flex flex-col gap-4 text-sm text-gray-400">
            <a href="#features" className="transition hover:text-violet-400">
              Features
            </a>

            <a href="#interviewers" className="transition hover:text-violet-400">
              Find Interviewers
            </a>

            <a href="#how-it-works" className="transition hover:text-violet-400">
              How It Works
            </a>
          </div>
        </div>

        {/* USER ROLES */}
        <div>
          <h3 className="mb-6 font-semibold text-white">
            For Everyone
          </h3>

          <div className="flex flex-col gap-4 text-sm text-gray-400">
            <Link to="/signup" className="transition hover:text-violet-400">
              Candidate Signup
            </Link>

            <Link to="/signup" className="transition hover:text-violet-400">
              Interviewer Signup
            </Link>

            <Link to="/login" className="transition hover:text-violet-400">
              User Login
            </Link>

            <Link
              to="/admin/login"
              className="flex items-center gap-2 transition hover:text-violet-400"
            >
              <ShieldCheck size={16} />
              Admin Login
            </Link>
          </div>
        </div>

        {/* GET STARTED */}
        <div>
          <h3 className="mb-6 font-semibold text-white">
            Get Started
          </h3>

          <p className="mb-5 text-sm leading-6 text-gray-400">
            Take the next step towards interview confidence.
          </p>

          <Link
            to="/signup"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
          >
            Join MockMate
            <ArrowUpRight size={17} />
          </Link>
        </div>

      </div>

      {/* BOTTOM BAR */}
      <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 md:flex-row">

        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} MockMate. All rights reserved.
        </p>

        <p className="flex items-center gap-2 text-sm text-gray-500">
          Made with
          <Heart size={15} className="text-violet-400" />
          for your career growth
        </p>

      </div>
    </footer>
  );
}

export default Footer;
