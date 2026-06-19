import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import GlassCard from "./GlassCard.jsx";

const STEPS = [
  "Reading resume PDF",
  "Fetching GitHub repositories",
  "Comparing against job description",
  "Scoring project relevance",
  "Generating AI explanations",
];

export default function AnalyzingState() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const delays = [800, 700, 750, 900, 0];
    let i = 0;
    function next() {
      i++;
      if (i < STEPS.length) {
        setTimeout(() => { setActiveIndex(i); next(); }, delays[i]);
      }
    }
    setTimeout(() => { setActiveIndex(0); next(); }, delays[0]);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto w-full max-w-xl px-6 sm:px-0"
    >
      <GlassCard className="relative overflow-hidden p-8">
        {/* fog sweep signature animation */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 animate-fogsweep opacity-90"
          style={{
            background:
              "linear-gradient(to bottom, transparent, rgba(242,244,245,0.10) 40%, rgba(242,244,245,0.16) 50%, rgba(242,244,245,0.10) 60%, transparent)",
            filter: "blur(6px)",
          }}
        />
        <div className="relative flex flex-col gap-4">
          {STEPS.map((step, i) => {
            const done = i < activeIndex;
            const current = i === activeIndex;
            return (
              <div key={step} className="flex items-center gap-3">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                    done
                      ? "border-teal-muted bg-teal-muted/20 text-teal-glow"
                      : current
                      ? "border-ice-400/60 text-ice-300"
                      : "border-white/10 text-mist-500"
                  }`}
                >
                  {done ? (
                    <Check size={13} />
                  ) : (
                    <span className={`h-1.5 w-1.5 rounded-full bg-current ${current ? "animate-pulse" : "opacity-30"}`} />
                  )}
                </div>
                <span className={`font-body text-[13.5px] transition-colors duration-300 ${done || current ? "text-mist-100" : "text-mist-500"}`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </motion.div>
  );
}
