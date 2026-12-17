
import { motion } from "motion/react";
import { Star, Briefcase, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface InterviewerCardProps {
  id: string;
  name: string;
  role: string;
  company: string;
  experience: string;
  rating: string;
  skills: string[];
  initials: string;
}

function InterviewerCard({
  id,
  name,
  role,
  company,
  experience,
  rating,
  skills,
  initials,
}: InterviewerCardProps) {
  const navigate = useNavigate();

  const handleViewProfile = () => {
    if (!id) {
      console.error("Interviewer ID is missing.");
      return;
    }

    navigate(`/interviewers/${id}`);
  };

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className="bg-[#111629] border border-white/10 rounded-2xl p-6 hover:border-violet-500/50 transition"
    >
      <div className="flex justify-between items-start">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-xl font-bold">
          {initials}
        </div>

        <div className="flex items-center gap-1 text-yellow-400">
          <Star size={16} fill="currentColor" />
          <span className="text-white text-sm">{rating}</span>
        </div>
      </div>

      <h3 className="text-xl font-semibold mt-5">{name}</h3>

      <p className="text-violet-300 text-sm mt-1">
        {role}
      </p>

      <div className="flex items-center gap-2 text-gray-400 text-sm mt-3">
        <Briefcase size={15} />
        {company} · {experience}
      </div>

      <div className="flex flex-wrap gap-2 mt-5">
        {skills.map((skill) => (
          <span
            key={skill}
            className="text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-gray-300"
          >
            {skill}
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={handleViewProfile}
        className="w-full mt-6 flex items-center justify-center gap-2 bg-violet-600/15 hover:bg-violet-600 text-violet-300 hover:text-white py-3 rounded-xl transition"
      >
        View Profile
        <ArrowUpRight size={17} />
      </button>
    </motion.div>
  );
}

export default InterviewerCard;
