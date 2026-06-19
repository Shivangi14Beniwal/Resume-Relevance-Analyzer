import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { FileUp, Github, FileText, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";
import GlassCard from "./GlassCard.jsx";

export default function UploadPanel({ onAnalyze, error, isAnalyzing }) {
  const [resumeFile, setResumeFile] = useState(null);
  const [githubInput, setGithubInput] = useState("");
  const [jdText, setJdText] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const canSubmit = resumeFile && githubInput.trim() && jdText.trim().length > 20;

  function handleFile(file) {
    if (file && file.type === "application/pdf") setResumeFile(file);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit || isAnalyzing) return;
    onAnalyze({ resumeFile, githubInput, jdText });
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="mx-auto grid w-full max-w-3xl gap-5 px-6 sm:px-0"
    >
      {/* Resume upload */}
      <GlassCard className="p-5">
        <label className="mb-3 flex items-center gap-2 font-body text-[13px] font-medium text-mist-200">
          <FileUp size={15} className="text-ice-400" />
          Resume (PDF)
        </label>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-7 text-center transition ${
            dragOver ? "border-teal-muted/60 bg-teal-muted/[0.06]" : "border-white/10 hover:border-white/20"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
          {resumeFile ? (
            <span className="inline-flex items-center gap-2 font-mono text-[13px] text-teal-glow">
              <CheckCircle2 size={15} /> {resumeFile.name}
            </span>
          ) : (
            <>
              <span className="font-body text-[13px] text-mist-300">Drop your resume here, or click to browse</span>
              <span className="mt-1 font-mono text-[11px] text-mist-500">PDF only · parsed locally in your browser</span>
            </>
          )}
        </div>
      </GlassCard>

      {/* GitHub */}
      <GlassCard className="p-5">
        <label className="mb-3 flex items-center gap-2 font-body text-[13px] font-medium text-mist-200">
          <Github size={15} className="text-ice-400" />
          GitHub profile
        </label>
        <input
          type="text"
          value={githubInput}
          onChange={(e) => setGithubInput(e.target.value)}
          placeholder="github.com/yourusername or just yourusername"
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-[13px] text-mist-100 placeholder:text-mist-500 outline-none transition focus:border-teal-muted/50"
        />
      </GlassCard>

      {/* Job description */}
      <GlassCard className="p-5">
        <label className="mb-3 flex items-center gap-2 font-body text-[13px] font-medium text-mist-200">
          <FileText size={15} className="text-ice-400" />
          Job description
        </label>
        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the full job description here..."
          rows={6}
          className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 font-body text-[13px] leading-relaxed text-mist-100 placeholder:text-mist-500 outline-none transition focus:border-teal-muted/50"
        />
      </GlassCard>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-400/20 bg-red-400/[0.06] px-4 py-3 font-body text-[13px] text-red-300">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!canSubmit || isAnalyzing}
        className="group mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-teal-muted to-teal-dim px-6 py-3.5 font-body text-[14px] font-medium text-graphite-950 transition disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:brightness-110"
      >
        {isAnalyzing ? "Analyzing…" : "Analyze relevance"}
        {!isAnalyzing && <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />}
      </button>
    </motion.form>
  );
}
