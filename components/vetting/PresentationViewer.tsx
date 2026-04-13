"use client";
import React, { useRef } from "react";
import type { CandidatePresentation, PresentationSlide } from "@/types";
import { Progress } from "@/components/ui/progress";

interface PresentationViewerProps {
  presentation: CandidatePresentation;
  onClose: () => void;
}

// ─── Individual Slide Renderers ───────────────────────────────────────────────

function CoverSlide({ slide, presentation }: { slide: PresentationSlide; presentation: CandidatePresentation }) {
  const { subtitle, date, preparedBy } = slide.content as {
    subtitle: string;
    date: string;
    preparedBy: string;
  };
  return (
    <div className="slide bg-gradient-to-br from-blue-800 to-blue-900 text-white rounded-xl p-10 flex flex-col justify-between min-h-[380px]">
      <div>
        <p className="text-blue-300 text-sm font-medium uppercase tracking-widest mb-4">
          Heartley Leadership Academy
        </p>
        <h1 className="text-3xl font-bold mb-2">{presentation.candidate.name}</h1>
        <p className="text-blue-200 text-lg">{subtitle}</p>
      </div>
      <div className="space-y-1 text-sm text-blue-300">
        <p>
          <span className="font-medium text-white">Search:</span>{" "}
          {presentation.searchTitle}
        </p>
        <p>
          <span className="font-medium text-white">Client:</span>{" "}
          {presentation.clientName}
        </p>
        <p>
          <span className="font-medium text-white">Prepared by:</span>{" "}
          {preparedBy ?? presentation.preparedBy}
        </p>
        <p>
          <span className="font-medium text-white">Date:</span>{" "}
          {date ?? new Date(presentation.preparedAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>
    </div>
  );
}

function SummarySlide({ slide, presentation }: { slide: PresentationSlide; presentation: CandidatePresentation }) {
  const { summaryText, overallScore, tier, recommendation, keyHighlights } = slide.content as {
    summaryText: string;
    overallScore: number;
    tier: string;
    recommendation: string;
    keyHighlights: string[];
  };
  const tierColor =
    tier === "Strong Fit" ? "text-green-600" :
    tier === "Good Fit" ? "text-blue-600" :
    tier === "Potential Fit" ? "text-yellow-600" : "text-red-600";

  return (
    <div className="slide bg-white rounded-xl p-8 min-h-[380px]">
      <h2 className="text-xl font-bold text-blue-900 mb-4 border-b pb-2">{slide.title}</h2>
      <div className="flex flex-col sm:flex-row gap-6">
        <div className="flex-1 space-y-3">
          <p className="text-sm text-gray-700">{summaryText}</p>
          <p className="text-sm text-gray-700 italic">{recommendation}</p>
          {keyHighlights?.length > 0 && (
            <ul className="space-y-1 mt-2">
              {keyHighlights.map((h, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-1.5">
                  <span className="text-blue-500">•</span> {h}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex-shrink-0 text-center">
          <div className="inline-flex flex-col items-center justify-center w-24 h-24 rounded-full border-4 border-blue-200 bg-blue-50">
            <span className="text-2xl font-bold text-blue-900">{Math.round(overallScore)}</span>
            <span className="text-xs text-blue-600">/ 100</span>
          </div>
          <p className={`mt-2 text-sm font-semibold ${tierColor}`}>{tier}</p>
        </div>
      </div>
    </div>
  );
}

function ProfileSlide({ slide }: { slide: PresentationSlide }) {
  const { name, currentTitle, careerHighlights, education, industries } = slide.content as {
    name: string;
    currentTitle: string;
    careerHighlights: string[];
    education: string;
    industries: string[];
  };
  return (
    <div className="slide bg-white rounded-xl p-8 min-h-[380px]">
      <h2 className="text-xl font-bold text-blue-900 mb-1 border-b pb-2">{slide.title}</h2>
      <p className="text-sm font-medium text-gray-700 mb-1">{name}</p>
      <p className="text-sm text-gray-500 mb-4">{currentTitle}</p>
      {careerHighlights?.length > 0 && (
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Career Highlights</h3>
          <ul className="space-y-1">
            {careerHighlights.map((h, i) => (
              <li key={i} className="text-sm text-gray-700 flex gap-1.5">
                <span className="text-blue-500">–</span> {h}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-4 text-sm">
        {education && (
          <div>
            <span className="font-medium text-gray-600">Education: </span>
            <span className="text-gray-700">{education}</span>
          </div>
        )}
        {industries?.length > 0 && (
          <div>
            <span className="font-medium text-gray-600">Industries: </span>
            <span className="text-gray-700">{industries.join(", ")}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function ScorecardSlide({ slide }: { slide: PresentationSlide }) {
  const { categories, overallScore } = slide.content as {
    categories: { name: string; score: number; weight: number; highlight: string }[];
    overallScore: number;
  };
  return (
    <div className="slide bg-white rounded-xl p-8 min-h-[380px]">
      <h2 className="text-xl font-bold text-blue-900 mb-4 border-b pb-2">{slide.title}</h2>
      <div className="space-y-3">
        {categories?.map((cat) => (
          <div key={cat.name}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-gray-700">{cat.name}</span>
              <div className="flex items-center gap-2 text-gray-500">
                <span className="text-xs">Weight: {cat.weight}%</span>
                <span className="font-bold text-gray-800">{cat.score}/100</span>
              </div>
            </div>
            <Progress value={cat.score} />
            {cat.highlight && (
              <p className="text-xs text-gray-500 mt-0.5 italic">{cat.highlight}</p>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 pt-3 border-t flex items-center justify-between">
        <span className="font-semibold text-gray-700">Overall Score</span>
        <span className="text-2xl font-bold text-blue-900">{Math.round(overallScore)}/100</span>
      </div>
    </div>
  );
}

function ComparisonSlide({ slide }: { slide: PresentationSlide }) {
  const { strengths, considerations, benchmarkNote } = slide.content as {
    strengths: string[];
    considerations: string[];
    benchmarkNote: string;
  };
  return (
    <div className="slide bg-white rounded-xl p-8 min-h-[380px]">
      <h2 className="text-xl font-bold text-blue-900 mb-4 border-b pb-2">{slide.title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-semibold text-green-700 mb-2 flex items-center gap-1">
            <span className="w-4 h-4 bg-green-100 rounded-full text-xs flex items-center justify-center">+</span>
            Strengths
          </h3>
          <ul className="space-y-1.5">
            {strengths?.map((s, i) => (
              <li key={i} className="text-sm text-gray-700 flex gap-1.5">
                <span className="text-green-500 flex-shrink-0">•</span> {s}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-orange-700 mb-2 flex items-center gap-1">
            <span className="w-4 h-4 bg-orange-100 rounded-full text-xs flex items-center justify-center">!</span>
            Considerations
          </h3>
          <ul className="space-y-1.5">
            {considerations?.map((c, i) => (
              <li key={i} className="text-sm text-gray-700 flex gap-1.5">
                <span className="text-orange-400 flex-shrink-0">•</span> {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {benchmarkNote && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-xs font-medium text-blue-700 mb-0.5">Benchmark Comparison</p>
          <p className="text-sm text-gray-700">{benchmarkNote}</p>
        </div>
      )}
    </div>
  );
}

function RecommendationSlide({ slide }: { slide: PresentationSlide }) {
  const { recommendation, tier, suggestedNextStep, interviewFocusAreas } = slide.content as {
    recommendation: string;
    tier: string;
    suggestedNextStep: string;
    interviewFocusAreas: string[];
  };
  const tierBg =
    tier === "Strong Fit" ? "bg-green-50 border-green-200 text-green-800" :
    tier === "Good Fit" ? "bg-blue-50 border-blue-200 text-blue-800" :
    tier === "Potential Fit" ? "bg-yellow-50 border-yellow-200 text-yellow-800" :
    "bg-red-50 border-red-200 text-red-800";
  return (
    <div className="slide bg-white rounded-xl p-8 min-h-[380px]">
      <h2 className="text-xl font-bold text-blue-900 mb-4 border-b pb-2">{slide.title}</h2>
      <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold border mb-4 ${tierBg}`}>
        {tier}
      </div>
      <p className="text-sm text-gray-700 mb-4">{recommendation}</p>
      {suggestedNextStep && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Suggested Next Step</p>
          <p className="text-sm text-gray-700">{suggestedNextStep}</p>
        </div>
      )}
      {interviewFocusAreas?.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Interview Focus Areas</p>
          <ul className="space-y-1">
            {interviewFocusAreas.map((a, i) => (
              <li key={i} className="text-sm text-gray-700 flex gap-1.5">
                <span className="text-blue-500">→</span> {a}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function QuestionsSlide({ slide }: { slide: PresentationSlide }) {
  const { questions, interviewGuidance } = slide.content as {
    questions: string[];
    interviewGuidance: string;
  };
  return (
    <div className="slide bg-white rounded-xl p-8 min-h-[380px]">
      <h2 className="text-xl font-bold text-blue-900 mb-4 border-b pb-2">{slide.title}</h2>
      {interviewGuidance && (
        <p className="text-sm text-gray-500 italic mb-4">{interviewGuidance}</p>
      )}
      <ol className="space-y-3">
        {questions?.map((q, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-800 text-xs font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <span className="text-sm text-gray-700">{q}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function renderSlide(slide: PresentationSlide, presentation: CandidatePresentation) {
  switch (slide.type) {
    case "cover": return <CoverSlide slide={slide} presentation={presentation} />;
    case "summary": return <SummarySlide slide={slide} presentation={presentation} />;
    case "profile": return <ProfileSlide slide={slide} />;
    case "scorecard": return <ScorecardSlide slide={slide} />;
    case "comparison": return <ComparisonSlide slide={slide} />;
    case "recommendation": return <RecommendationSlide slide={slide} />;
    case "questions": return <QuestionsSlide slide={slide} />;
    default: return (
      <div className="slide bg-white rounded-xl p-8 min-h-[380px]">
        <h2 className="text-xl font-bold text-blue-900 mb-4">{slide.title}</h2>
        <pre className="text-xs text-gray-600 overflow-auto">
          {JSON.stringify(slide.content, null, 2)}
        </pre>
      </div>
    );
  }
}

// ─── Main Viewer ──────────────────────────────────────────────────────────────

export function PresentationViewer({ presentation, onClose }: PresentationViewerProps) {
  const [currentSlide, setCurrentSlide] = React.useState(0);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex flex-col items-center justify-start overflow-y-auto py-8 px-4">
      {/* Header */}
      <div className="w-full max-w-3xl mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-lg">
            {presentation.candidate.name} — {presentation.searchTitle}
          </h2>
          <p className="text-gray-400 text-sm">{presentation.clientName}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-3 py-1.5 bg-white text-gray-800 text-sm rounded-lg hover:bg-gray-100 flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print / PDF
          </button>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700"
          >
            Close
          </button>
        </div>
      </div>

      {/* Slide Navigation */}
      <div className="w-full max-w-3xl mb-3 flex items-center gap-2 flex-wrap">
        {presentation.slides.map((slide, i) => (
          <button
            key={i}
            onClick={() => setCurrentSlide(i)}
            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              currentSlide === i
                ? "bg-white text-blue-900"
                : "bg-white/20 text-white hover:bg-white/30"
            }`}
          >
            {i + 1}. {slide.title}
          </button>
        ))}
      </div>

      {/* Current Slide */}
      <div className="w-full max-w-3xl print:block" ref={printRef}>
        <div className="print:hidden">
          {renderSlide(presentation.slides[currentSlide], presentation)}
        </div>
        {/* Print view: all slides */}
        <div className="hidden print:block space-y-8">
          {presentation.slides.map((slide, i) => (
            <div key={i} className="page-break-after">
              {renderSlide(slide, presentation)}
            </div>
          ))}
        </div>
      </div>

      {/* Prev / Next */}
      <div className="w-full max-w-3xl mt-4 flex items-center justify-between print:hidden">
        <button
          onClick={() => setCurrentSlide((p) => Math.max(0, p - 1))}
          disabled={currentSlide === 0}
          className="px-4 py-2 text-sm text-white bg-white/20 rounded-lg disabled:opacity-30 hover:bg-white/30"
        >
          ← Previous
        </button>
        <span className="text-white text-sm">
          {currentSlide + 1} / {presentation.slides.length}
        </span>
        <button
          onClick={() => setCurrentSlide((p) => Math.min(presentation.slides.length - 1, p + 1))}
          disabled={currentSlide === presentation.slides.length - 1}
          className="px-4 py-2 text-sm text-white bg-white/20 rounded-lg disabled:opacity-30 hover:bg-white/30"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
