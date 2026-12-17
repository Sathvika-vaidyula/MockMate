
import { motion } from "motion/react";
import {
  Search,
  CalendarCheck,
  MessageSquareText,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Find Your Interviewer",
    description:
      "Explore experienced professionals and find an interviewer based on your skills, experience, and career goals.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Book Your Session",
    description:
      "Choose an available time slot that suits your schedule and book your personalized mock interview.",
  },
  {
    number: "03",
    icon: MessageSquareText,
    title: "Practice & Get Feedback",
    description:
      "Attend your mock interview, understand your strengths, and receive structured feedback to improve.",
  },
];

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative px-8 md:px-16 py-24 bg-[#080B18] overflow-hidden"
    >
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-96 h-96 bg-violet-600/10 blur-[120px] rounded-full" />

      <div className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <p className="text-violet-400 uppercase tracking-widest text-sm font-semibold">
            Simple process
          </p>

          <h2 className="text-4xl md:text-5xl font-bold mt-4">
            How MockMate Works
          </h2>

          <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
            Your journey towards interview confidence starts
            with three simple steps.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.2,
                }}
                whileHover={{ y: -8 }}
                className="relative bg-[#111629] border border-white/10 hover:border-violet-500/50 rounded-2xl p-8 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <div className="w-14 h-14 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
                    <Icon size={27} />
                  </div>

                  <span className="text-4xl font-bold text-white/10">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-xl font-semibold mt-7">
                  {step.title}
                </h3>

                <p className="text-gray-400 leading-7 mt-4">
                  {step.description}
                </p>

                {index !== 2 && (
                  <div className="hidden md:flex absolute -right-5 top-1/2 z-20 w-10 h-10 rounded-full bg-violet-600 items-center justify-center">
                    <ArrowRight size={18} />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
