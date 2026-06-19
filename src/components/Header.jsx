import { ScanLine } from "lucide-react";

export default function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-6 sm:px-10">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
          <ScanLine size={16} className="text-teal-glow" strokeWidth={1.75} />
        </div>
        <span className="font-display text-[15px] font-medium tracking-tight text-mist-100">
          Resume Relevance Analyzer
        </span>
      </div>
      <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-mist-500 sm:block">
        No invented experience — ever
      </span>
    </header>
  );
}
