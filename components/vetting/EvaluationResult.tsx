"use client";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { EvaluationResult as EvalResult } from "@/types";

type TierVariant = "success" | "default" | "warning" | "danger";

const TIER_STYLES: Record<string, TierVariant> = {
  "Strong Fit": "success",
  "Good Fit": "default",
  "Potential Fit": "warning",
  "Not Recommended": "danger",
};

const TIER_RING: Record<string, string> = {
  "Strong Fit": "ring-green-400 text-green-700",
  "Good Fit": "ring-blue-400 text-blue-700",
  "Potential Fit": "ring-yellow-400 text-yellow-700",
  "Not Recommended": "ring-red-400 text-red-700",
};

interface EvaluationResultProps {
  evaluation: EvalResult;
  onGeneratePresentation: () => void;
  generatingPresentation: boolean;
}

export function EvaluationResultCard({
  evaluation,
  onGeneratePresentation,
  generatingPresentation,
}: EvaluationResultProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div
          className={`flex-shrink-0 w-24 h-24 rounded-full ring-4 flex flex-col items-center justify-center ${
            TIER_RING[evaluation.tier] ?? "ring-gray-300 text-gray-600"
          }`}
        >
          <span className="text-2xl font-bold">{Math.round(evaluation.overallScore)}</span>
          <span className="text-xs">/ 100</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-bold text-gray-900">{evaluation.candidateName}</h3>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <Badge variant={TIER_STYLES[evaluation.tier] ?? "neutral"}>
              {evaluation.tier}
            </Badge>
            <span className="text-sm text-gray-500">
              Evaluated {new Date(evaluation.evaluatedAt).toLocaleDateString()}
            </span>
          </div>
          <p className="mt-2 text-sm text-gray-700 leading-relaxed">
            {evaluation.executiveSummary}
          </p>
        </div>
      </div>

      {/* Recommendation */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-semibold text-gray-800 mb-2">Recommendation</h4>
          <p className="text-sm text-gray-700">{evaluation.recommendation}</p>
        </CardContent>
      </Card>

      {/* Scorecard */}
      <div>
        <h4 className="font-semibold text-gray-800 mb-3">Evaluation Scorecard</h4>
        <div className="space-y-3">
          {evaluation.categories.map((cat) => (
            <div key={cat.name}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium text-gray-700">{cat.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{cat.weight}% weight</span>
                  <span className="text-sm font-bold text-gray-800">{cat.score}/100</span>
                </div>
              </div>
              <Progress value={cat.score} />
              {cat.notes && (
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{cat.notes}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Strengths & Gaps side by side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-green-700 mb-2 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Top Strengths
            </h4>
            <ul className="space-y-1">
              {evaluation.topStrengths.map((s, i) => (
                <li key={i} className="text-sm text-gray-700 flex gap-1.5">
                  <span className="text-green-500 flex-shrink-0 mt-0.5">•</span>
                  {s}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-orange-700 mb-2 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 110 18A9 9 0 0112 3z" />
              </svg>
              Key Gaps / Watch Items
            </h4>
            {evaluation.keyGaps.length > 0 ? (
              <ul className="space-y-1">
                {evaluation.keyGaps.map((g, i) => (
                  <li key={i} className="text-sm text-gray-700 flex gap-1.5">
                    <span className="text-orange-400 flex-shrink-0 mt-0.5">•</span>
                    {g}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500 italic">No significant gaps identified.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Benchmark Comparison */}
      {evaluation.benchmarkComparison && (
        <Card>
          <CardContent className="p-4">
            <h4 className="font-semibold text-blue-700 mb-2">Benchmark Comparison</h4>
            <p className="text-sm text-gray-700">{evaluation.benchmarkComparison}</p>
          </CardContent>
        </Card>
      )}

      {/* Interview Questions */}
      {evaluation.interviewQuestions?.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-800 mb-2">Suggested Interview Questions</h4>
          <ol className="list-decimal list-inside space-y-2">
            {evaluation.interviewQuestions.map((q, i) => (
              <li key={i} className="text-sm text-gray-700">
                {q}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Generate Presentation Button */}
      {evaluation.presentationReady && (
        <div className="pt-2 border-t">
          <button
            onClick={onGeneratePresentation}
            disabled={generatingPresentation}
            className="w-full sm:w-auto px-6 py-2.5 bg-blue-700 text-white text-sm font-medium rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {generatingPresentation ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating Presentation...
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Generate Client Presentation
              </>
            )}
          </button>
          {!evaluation.presentationReady && (
            <p className="text-xs text-gray-500 mt-1">
              Candidate score below 65 — presentation not recommended.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
