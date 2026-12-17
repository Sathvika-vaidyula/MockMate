
import { motion } from "motion/react";
import {
  UserRound,
  Video,
  CalendarDays,
  MessageSquareText,
  ShieldCheck,
  Users,
  BarChart3,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: UserRound,
    title: "Candidate Experience",
    description:
      "Find experienced professionals, book mock interviews, and improve your interview performance.",
    points: [
      "Personalized candidate profile",
      "Search and filter interviewers",
      "Book and manage sessions",
      "Receive structured feedback",
    ],
    color: "text-violet-400",
    bg: "bg-violet-500/15",
  },
  {
    icon: Video,
    title: "Interviewer Experience",
    description:
      "Share your professional expertise, manage interview requests, and help candidates grow.",
    points: [
      "Professional interviewer profile",
      "Manage availability and slots",
      "Accept or reject bookings",
      "Submit interview feedback",
    ],
    color: "text-cyan-400",
    bg: "bg-cyan-500/15",
  },
  {
    icon: ShieldCheck,
    title: "Admin Dashboard",
    description:
      "Manage the platform, monitor bookings, and maintain a trusted interview ecosystem.",
    points: [
      "Manage candidates and interviewers",
      "Approve interviewer profiles",
      "Monitor all bookings",
      "View platform statistics",
    ],
    color: "text-emerald-400",
    bg: "bg-emerald-500/15",
  },
];

const platformFeatures = [
  {
    icon: CalendarDays,
    title: "Flexible Scheduling",
    description: "Choose convenient interview slots based on availability.",
  },
  {
    icon: MessageSquareText,
    title: "Structured Feedback",
    description: "Receive actionable feedback after every mock interview.",
  },
  {
    icon: Users,
    title: "Expert Connections",
    description: "Connect with professionals across different industries.",
  },
  {
    icon: BarChart3,
    title: "Track Your Progress",
    description: "Keep track of your upcoming and completed sessions.",
  },
];

function Features() {
  return (
    <section
      id="features"
      className="relative px-8 md:px-16 py-24 bg-[#0B1020] overflow-hidden"
    >
      {/* Background Glow */}
      <div className="absolute top-20 right-0 w-96 h-96 bg-violet-600/10 blur-[120px] rounded-full" />

      <div className="relative z-10">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-2 text-violet-400 uppercase tracking-widest text-sm font-semibold">
            <Sparkles size={16} />
            Platform Features
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mt-4">
            Everything You Need to
            <span className="block text-violet-400 mt-2">
              Succeed Together
            </span>
          </h2>

          <p className="text-gray-400 mt-5 max-w-2xl mx-auto leading-7">
            A complete mock interview platform designed for candidates,
            experienced professionals, and administrators.
          </p>
        </motion.div>

        {/* Role-Based Feature Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.15,
                }}
                whileHover={{ y: -8 }}
                className="bg-[#111629] border border-white/10 hover:border-violet-500/40 rounded-2xl p-8 transition-colors"
              >
                <div
                  className={`w-14 h-14 rounded-xl ${feature.bg} ${feature.color} flex items-center justify-center`}
                >
                  <Icon size={28} />
                </div>

                <h3 className="text-xl font-bold mt-6">
                  {feature.title}
                </h3>

                <p className="text-gray-400 text-sm leading-7 mt-3">
                  {feature.description}
                </p>

                <div className="mt-6 space-y-4">
                  {feature.points.map((point) => (
                    <div
                      key={point}
                      className="flex items-center gap-3 text-sm text-gray-300"
                    >
                      <CheckCircle2
                        size={17}
                        className="text-violet-400 shrink-0"
                      />
                      {point}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Platform Benefits */}
        <div className="mt-24">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h3 className="text-3xl md:text-4xl font-bold">
              Designed for a Better Experience
            </h3>

            <p className="text-gray-400 mt-3">
              Powerful features that make interview preparation easier.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {platformFeatures.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.12,
                  }}
                  whileHover={{ y: -6 }}
                  className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-violet-500/40 transition-colors"
                >
                  <Icon
                    size={27}
                    className="text-violet-400"
                  />

                  <h4 className="font-semibold mt-5">
                    {item.title}
                  </h4>

                  <p className="text-sm text-gray-400 leading-6 mt-2">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}

export default Features;
