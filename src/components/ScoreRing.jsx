import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function useCountUp(target, duration = 1100) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export default function ScoreRing({ percent }) {
  const display = useCountUp(percent);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);

  const tone =
    percent >= 75 ? "#8fd4cb" : percent >= 45 ? "#aecddb" : "#9aa3a9";

  return (
    <div className="relative flex h-36 w-36 items-center justify-center">
      <svg width="144" height="144" className="-rotate-90">
        <circle cx="72" cy="72" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        <motion.circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-3xl font-semibold text-mist-100">{display}%</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist-500">match</span>
      </div>
    </div>
  );
}
