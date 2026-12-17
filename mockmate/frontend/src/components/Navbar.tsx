
import { motion } from "motion/react";
import { Video } from "lucide-react";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7 }}
      className="flex items-center justify-between border-b border-white/10 px-8 py-6 md:px-16"
    >
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2">
        <Video className="text-violet-400" size={28} />
        <span className="text-2xl font-bold text-white">
          MockMate
        </span>
      </Link>

      {/* Navigation Links */}
      <div className="hidden items-center gap-8 text-gray-300 md:flex">
        <a
          href="#features"
          className="transition hover:text-violet-400"
        >
          Features
        </a>

        <a
          href="#how-it-works"
          className="transition hover:text-violet-400"
        >
          How it works
        </a>

        <a
          href="#interviewers"
          className="transition hover:text-violet-400"
        >
          Interviewers
        </a>
      </div>

      {/* Authentication Buttons */}
      <div className="flex items-center gap-3">
        <Link
          to="/login"
          className="px-4 py-2 text-white transition hover:text-violet-400"
        >
          Login
        </Link>

        <Link
          to="/signup"
          className="rounded-xl bg-violet-600 px-5 py-2 text-white transition hover:bg-violet-500"
        >
          Get Started
        </Link>
      </div>
    </motion.nav>
  );
}

export default Navbar;
