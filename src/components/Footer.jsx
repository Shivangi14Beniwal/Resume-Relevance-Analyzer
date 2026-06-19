import { ArrowUpRight, Mail } from "lucide-react";
import { DEVELOPER_NAME, DEVELOPER_EMAIL, DIGITAL_HEROES_URL, DIGITAL_HEROES_LABEL } from "../config.js";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/[0.06] px-6 py-8 sm:px-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="font-mono text-[12px] text-mist-400">
          <div className="text-mist-200">{DEVELOPER_NAME}</div>
          <a
            href={`mailto:${DEVELOPER_EMAIL}`}
            className="inline-flex items-center gap-1.5 text-ice-400 transition hover:text-ice-300"
          >
            <Mail size={12} />
            {DEVELOPER_EMAIL}
          </a>
        </div>

        <a
          href={DIGITAL_HEROES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 font-body text-[13px] font-medium text-mist-200 transition hover:border-teal-muted/40 hover:bg-white/[0.07] hover:text-white"
        >
          {DIGITAL_HEROES_LABEL}
          <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </footer>
  );
}
