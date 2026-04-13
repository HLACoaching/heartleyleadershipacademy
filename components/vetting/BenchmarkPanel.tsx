"use client";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BenchmarkCandidate, CandidateStage } from "@/types";

const STAGE_VARIANTS: Record<CandidateStage, "success" | "default" | "neutral"> = {
  "Final Round": "success",
  "Semi-Final": "default",
  "Presented": "neutral",
  "Placed": "success",
};

interface BenchmarkPanelProps {
  candidates: BenchmarkCandidate[];
  loading: boolean;
  configured: boolean;
  onRefresh: () => void;
}

export function BenchmarkPanel({
  candidates,
  loading,
  configured,
  onRefresh,
}: BenchmarkPanelProps) {
  if (!configured) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center">
        <svg
          className="mx-auto h-8 w-8 text-gray-400 mb-2"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
          />
        </svg>
        <p className="text-sm font-medium text-gray-700">Google Drive not connected</p>
        <p className="text-xs text-gray-500 mt-1">
          Configure <code className="bg-gray-100 px-1 rounded">GOOGLE_DRIVE_FOLDER_ID</code> and Google credentials
          in your <code className="bg-gray-100 px-1 rounded">.env.local</code> to load benchmark candidates from Drive.
        </p>
        <p className="text-xs text-gray-400 mt-2">
          Evaluations will proceed without benchmarks until Drive is connected.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          {candidates.length} benchmark candidate{candidates.length !== 1 ? "s" : ""} loaded from Google Drive
        </p>
        <button
          onClick={onRefresh}
          className="text-xs text-blue-600 hover:underline"
        >
          Refresh
        </button>
      </div>

      {candidates.length === 0 ? (
        <div className="text-center py-4 text-sm text-gray-500">
          No candidate files found in the configured Drive folder.
          <br />
          <span className="text-xs text-gray-400">
            Ensure folders named &quot;Semi-Final&quot; or &quot;Final Round&quot; exist under your root folder.
          </span>
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {candidates.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-800 truncate">
                        {c.name}
                      </span>
                      <Badge variant={STAGE_VARIANTS[c.stage]}>{c.stage}</Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{c.title}</p>
                    {c.industries && c.industries.length > 0 && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {c.industries.slice(0, 3).join(" · ")}
                      </p>
                    )}
                  </div>
                  {c.yearsOfExperience && (
                    <span className="flex-shrink-0 text-xs text-gray-500 whitespace-nowrap">
                      {c.yearsOfExperience}y exp
                    </span>
                  )}
                </div>
                {c.summary && (
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{c.summary}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
