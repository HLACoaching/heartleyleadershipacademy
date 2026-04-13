"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResumeUploader } from "@/components/vetting/ResumeUploader";
import { SearchCriteriaForm } from "@/components/vetting/SearchCriteriaForm";
import { EvaluationResultCard } from "@/components/vetting/EvaluationResult";
import { BenchmarkPanel } from "@/components/vetting/BenchmarkPanel";
import { PresentationViewer } from "@/components/vetting/PresentationViewer";
import type {
  ResumeFile,
  SearchCriteria,
  BenchmarkCandidate,
  EvaluationResult,
  CandidatePresentation,
} from "@/types";

const DEFAULT_CRITERIA: SearchCriteria = {
  jobTitle: "",
  clientName: "",
  industry: "",
  location: "",
  yearsOfExperience: "",
  educationRequirements: "",
  keyCompetencies: [],
  mustHaves: [],
  niceToHaves: [],
  additionalContext: "",
};

type Step = "input" | "evaluating" | "results";

export default function VettingPage() {
  // ── State ────────────────────────────────────────────────────────────────
  const [step, setStep] = useState<Step>("input");
  const [resume, setResume] = useState<ResumeFile | undefined>();
  const [criteria, setCriteria] = useState<SearchCriteria>(DEFAULT_CRITERIA);
  const [useBenchmarks, setUseBenchmarks] = useState(true);

  const [benchmarks, setBenchmarks] = useState<BenchmarkCandidate[]>([]);
  const [benchmarksLoading, setBenchmarksLoading] = useState(false);
  const [benchmarksConfigured, setBenchmarksConfigured] = useState(false);

  const [evaluation, setEvaluation] = useState<EvaluationResult | undefined>();
  const [evalError, setEvalError] = useState<string | null>(null);

  const [presentation, setPresentation] = useState<CandidatePresentation | undefined>();
  const [presentationLoading, setPresentationLoading] = useState(false);
  const [showPresentation, setShowPresentation] = useState(false);

  // ── Load benchmarks on mount ──────────────────────────────────────────────
  const loadBenchmarks = useCallback(async () => {
    setBenchmarksLoading(true);
    try {
      const res = await fetch("/api/benchmarks");
      const data = await res.json();
      setBenchmarksConfigured(data.configured ?? false);
      setBenchmarks(data.candidates ?? []);
    } catch {
      setBenchmarksConfigured(false);
    } finally {
      setBenchmarksLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBenchmarks();
  }, [loadBenchmarks]);

  // ── Evaluate ─────────────────────────────────────────────────────────────
  const handleEvaluate = async () => {
    if (!resume) return;
    if (!criteria.jobTitle || !criteria.clientName) {
      setEvalError("Please fill in the Position and Client Name fields.");
      return;
    }

    setEvalError(null);
    setStep("evaluating");

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, criteria, useBenchmarks }),
      });
      const data = await res.json();

      if (!data.success) {
        setEvalError(data.error ?? "Evaluation failed.");
        setStep("input");
        return;
      }

      setEvaluation(data.evaluation);
      setStep("results");
    } catch {
      setEvalError("Network error — please try again.");
      setStep("input");
    }
  };

  // ── Generate Presentation ─────────────────────────────────────────────────
  const handleGeneratePresentation = async () => {
    if (!evaluation) return;
    setPresentationLoading(true);
    try {
      const res = await fetch("/api/presentations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ evaluation, criteria }),
      });
      const data = await res.json();
      if (data.success && data.presentation) {
        setPresentation(data.presentation);
        setShowPresentation(true);
      }
    } catch {
      // swallow — user can retry
    } finally {
      setPresentationLoading(false);
    }
  };

  // ── Reset ─────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setStep("input");
    setResume(undefined);
    setCriteria(DEFAULT_CRITERIA);
    setEvaluation(undefined);
    setEvalError(null);
    setPresentation(undefined);
    setShowPresentation(false);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Presentation Overlay */}
      {showPresentation && presentation && (
        <PresentationViewer
          presentation={presentation}
          onClose={() => setShowPresentation(false)}
        />
      )}

      <div className="min-h-screen bg-gray-50">
        {/* Nav */}
        <header className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
            <Link href="/" className="text-sm font-semibold text-blue-800 hover:underline">
              ← Heartley Leadership Academy
            </Link>
            <span className="text-sm font-medium text-gray-700">Vetting Bot</span>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Resume Vetting Bot</h1>
            <p className="text-sm text-gray-500 mt-1">
              Upload a resume, define the search, and get an AI-powered candidate evaluation
              benchmarked against your past semi-final and final round placements.
            </p>
          </div>

          {/* Error Banner */}
          {evalError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {evalError}
            </div>
          )}

          {step === "evaluating" && (
            <div className="flex flex-col items-center justify-center py-24 space-y-4">
              <svg
                className="animate-spin h-10 w-10 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <p className="text-gray-600 text-sm font-medium">
                Evaluating candidate{useBenchmarks && benchmarks.length > 0 ? ` against ${benchmarks.length} benchmarks` : ""}…
              </p>
              <p className="text-gray-400 text-xs">This usually takes 15–30 seconds</p>
            </div>
          )}

          {step !== "evaluating" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Input */}
              <div className="lg:col-span-2 space-y-6">

                {step === "results" && evaluation ? (
                  <>
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-gray-800">Evaluation Results</h2>
                      <button
                        onClick={handleReset}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        Evaluate another candidate →
                      </button>
                    </div>
                    <EvaluationResultCard
                      evaluation={evaluation}
                      onGeneratePresentation={handleGeneratePresentation}
                      generatingPresentation={presentationLoading}
                    />
                  </>
                ) : (
                  <>
                    {/* Resume Upload */}
                    <Card>
                      <CardContent className="p-5">
                        <h2 className="text-base font-semibold text-gray-800 mb-3">
                          1. Upload Resume
                        </h2>
                        <ResumeUploader
                          onFileLoaded={setResume}
                          currentFile={resume}
                        />
                      </CardContent>
                    </Card>

                    {/* Search Criteria */}
                    <Card>
                      <CardContent className="p-5">
                        <h2 className="text-base font-semibold text-gray-800 mb-4">
                          2. Define the Search
                        </h2>
                        <SearchCriteriaForm
                          value={criteria}
                          onChange={setCriteria}
                        />
                      </CardContent>
                    </Card>

                    {/* Benchmark Toggle */}
                    {benchmarksConfigured && benchmarks.length > 0 && (
                      <div className="flex items-center gap-3 px-1">
                        <input
                          type="checkbox"
                          id="use-benchmarks"
                          checked={useBenchmarks}
                          onChange={(e) => setUseBenchmarks(e.target.checked)}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <label htmlFor="use-benchmarks" className="text-sm text-gray-700">
                          Benchmark against past semi-final / final round candidates (
                          {benchmarks.length} loaded)
                        </label>
                      </div>
                    )}

                    {/* Evaluate Button */}
                    <Button
                      onClick={handleEvaluate}
                      disabled={!resume || !criteria.jobTitle || !criteria.clientName}
                      className="w-full py-3 text-white text-base font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Evaluate Candidate
                    </Button>
                  </>
                )}
              </div>

              {/* Right Column: Benchmarks */}
              <div className="space-y-4">
                <Card>
                  <CardContent className="p-5">
                    <h2 className="text-base font-semibold text-gray-800 mb-3">
                      Benchmark Candidates
                    </h2>
                    <p className="text-xs text-gray-500 mb-3">
                      Past candidates who reached semi-final or final rounds — used as the
                      calibration standard for evaluations.
                    </p>
                    <BenchmarkPanel
                      candidates={benchmarks}
                      loading={benchmarksLoading}
                      configured={benchmarksConfigured}
                      onRefresh={loadBenchmarks}
                    />
                  </CardContent>
                </Card>

                {/* How it works */}
                <Card>
                  <CardContent className="p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">How It Works</h3>
                    <ol className="space-y-2 text-xs text-gray-600">
                      <li className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">1</span>
                        Upload the candidate&apos;s resume (PDF, DOCX, or TXT)
                      </li>
                      <li className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">2</span>
                        Fill in the search brief — position, client, key competencies
                      </li>
                      <li className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">3</span>
                        Claude evaluates against 6 weighted competency categories
                      </li>
                      <li className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">4</span>
                        Benchmark comparison to your past semi-final/final candidates
                      </li>
                      <li className="flex gap-2">
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">5</span>
                        Generate a polished client presentation in one click
                      </li>
                    </ol>
                  </CardContent>
                </Card>

                {/* Scoring Key */}
                <Card>
                  <CardContent className="p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2">Scoring Key</h3>
                    <div className="space-y-1.5">
                      {[
                        { tier: "Strong Fit", range: "80–100", color: "bg-green-500" },
                        { tier: "Good Fit", range: "65–79", color: "bg-blue-500" },
                        { tier: "Potential Fit", range: "50–64", color: "bg-yellow-500" },
                        { tier: "Not Recommended", range: "< 50", color: "bg-red-500" },
                      ].map((t) => (
                        <div key={t.tier} className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${t.color}`} />
                          <span className="text-xs text-gray-700 font-medium">{t.tier}</span>
                          <span className="text-xs text-gray-400 ml-auto">{t.range}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
