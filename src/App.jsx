import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import FogBackground from "./components/FogBackground.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import UploadPanel from "./components/UploadPanel.jsx";
import AnalyzingState from "./components/AnalyzingState.jsx";
import ScoreRing from "./components/ScoreRing.jsx";
import MatchExplanation from "./components/MatchExplanation.jsx";
import ProjectRanking from "./components/ProjectRanking.jsx";
import MissingSkills from "./components/MissingSkills.jsx";
import Suggestions from "./components/Suggestions.jsx";
import ATSOptimization from "./components/ATSOptimization.jsx";
import ResumePreview from "./components/ResumePreview.jsx";
import OptimizedResume from "./components/OptimizedResume.jsx";

import { parseResume } from "./lib/extractor.js";
import { fetchGithubProjects } from "./lib/githubApi.js";
import { computeMatchScore, buildProjectList, findMissingSkills } from "./lib/scoring.js";
import { getAnalysisReport } from "./lib/aiClient.js";

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function App() {
  const [step, setStep] = useState("upload"); // upload | analyzing | results | optimized
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  async function handleAnalyze({ resumeFile, githubInput, jdText }) {
    setError("");
    setStep("analyzing");

    try {
      const { extractTextFromPdf } = await import("./lib/pdfParser.js");
      const [{ fullText }, githubRepos] = await Promise.all([
        extractTextFromPdf(resumeFile),
        fetchGithubProjects(githubInput),
        wait(1400), // keeps the analyzing animation from flashing on fast networks
      ]);

      const resume = parseResume(fullText);
      const { resumeSkills, githubSkills, jdSkills, matched, matchScore } = computeMatchScore(fullText, githubRepos, jdText);
      const rankedProjects = buildProjectList(resume.entries, githubRepos, jdSkills);
      const missingSkills = findMissingSkills(resumeSkills, githubSkills, jdSkills);

      const report = await getAnalysisReport({
        matchScore,
        matched,
        jdSkills,
        rankedProjects,
        missingSkills,
        resumeEntries: resume.entries,
        resumeSkills,
      });

      const reorderedEntries = rankedProjects
        .filter((p) => p.source === "resume")
        .map((p) => ({ id: p.id, raw: p.raw, relevance: p.relevance, title: p.title }));

      const { projects, experience, education, certifications, achievements, summary, skills, header } = resume.sections;
      const otherSections = { summary, skills, education, certifications, achievements };

      setData({
        matchScore,
        rankedProjects,
        missingSkills,
        report,
        reorderedEntries,
        otherSections,
        // Fallback content — always present regardless of parsing quality
        fullText,
        rawProjectText: resume.rawProjectText,
        rawExperienceText: experience || "",
        resumeHeader: header || "",
      });
      setStep("results");
    } catch (err) {
      setError(err.message || "Something went wrong while analyzing. Please check your inputs and try again.");
      setStep("upload");
    }
  }

  function handleRestart() {
    setData(null);
    setError("");
    setStep("upload");
  }

  return (
    <div className="relative min-h-screen font-body">
      <FogBackground />
      <Header />

      <main className="px-0 pb-16 pt-4">
        <AnimatePresence mode="wait">
          {step === "upload" && (
            <motion.div key="upload" exit={{ opacity: 0 }} className="flex flex-col gap-10">
              <div className="mx-auto max-w-2xl px-6 text-center sm:px-0">
                <h1 className="text-gradient-mist font-display text-[28px] font-semibold leading-tight tracking-tight sm:text-[34px]">
                  See what's actually relevant — nothing invented.
                </h1>
                <p className="mx-auto mt-3 max-w-lg font-body text-[14.5px] leading-relaxed text-mist-400">
                  Upload your resume, link your GitHub, paste a job description. You get a match score,
                  a ranked project list, and reordering suggestions — built only from things you've actually done.
                </p>
              </div>
              <UploadPanel onAnalyze={handleAnalyze} error={error} isAnalyzing={false} />
            </motion.div>
          )}

          {step === "analyzing" && (
            <motion.div key="analyzing" exit={{ opacity: 0 }}>
              <AnalyzingState />
            </motion.div>
          )}

          {step === "results" && data && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 sm:px-0"
            >
              <div className="flex flex-col items-center gap-2 py-2">
                <ScoreRing percent={data.matchScore} />
                <p className="font-body text-[13px] text-mist-400">
                  Overall overlap between your real experience and this job description.
                </p>
              </div>

              <MatchExplanation explanation={data.report.matchExplanation} mode={data.report.mode} model={data.report.model} />

              <ProjectRanking projects={data.rankedProjects} explanations={data.report.projectExplanations} />
              <MissingSkills missingSkills={data.missingSkills} explanations={data.report.missingSkillExplanations} />
              <Suggestions recommendations={data.report.reorderRecommendations} />
              <ATSOptimization notes={data.report.atsNotes} />
              <ResumePreview
                reorderedEntries={data.reorderedEntries}
                otherSections={data.otherSections}
                rawProjectText={data.rawProjectText}
                rawExperienceText={data.rawExperienceText}
                resumeHeader={data.resumeHeader}
                onApprove={() => setStep("optimized")}
              />

              <button
                onClick={handleRestart}
                className="mx-auto mt-2 font-body text-[12.5px] text-mist-500 underline-offset-4 transition hover:text-mist-300 hover:underline"
              >
                Start over with a different role
              </button>
            </motion.div>
          )}

          {step === "optimized" && data && (
            <motion.div
              key="optimized"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mx-auto w-full max-w-3xl px-6 sm:px-0"
            >
              <OptimizedResume
                reorderedEntries={data.reorderedEntries}
                otherSections={data.otherSections}
                rawProjectText={data.rawProjectText}
                rawExperienceText={data.rawExperienceText}
                resumeHeader={data.resumeHeader}
                fullText={data.fullText}
                onRestart={handleRestart}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}
