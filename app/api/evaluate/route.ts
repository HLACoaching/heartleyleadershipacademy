import { NextRequest, NextResponse } from "next/server";
import type { EvaluateRequest, EvaluateResponse, BenchmarkCandidate } from "@/types";
import { evaluateResume } from "@/lib/anthropic";
import {
  parseLocalResume,
  fetchBenchmarkCandidates,
  isGoogleDriveConfigured,
} from "@/lib/google-drive";

export async function POST(
  request: NextRequest
): Promise<NextResponse<EvaluateResponse>> {
  try {
    const body = (await request.json()) as EvaluateRequest;
    const { resume, criteria, useBenchmarks } = body;

    if (!resume?.content || !resume?.type) {
      return NextResponse.json(
        { success: false, error: "Resume file is required" },
        { status: 400 }
      );
    }

    if (!criteria?.jobTitle || !criteria?.clientName) {
      return NextResponse.json(
        { success: false, error: "Job title and client name are required" },
        { status: 400 }
      );
    }

    // Parse the uploaded resume
    let resumeText: string;
    try {
      resumeText = await parseLocalResume(resume.content, resume.type);
    } catch {
      return NextResponse.json(
        {
          success: false,
          error:
            "Failed to parse resume. Please upload a PDF, DOCX, or plain text file.",
        },
        { status: 400 }
      );
    }

    if (!resumeText || resumeText.trim().length < 100) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Could not extract meaningful text from the resume. Please check the file.",
        },
        { status: 400 }
      );
    }

    // Fetch benchmark candidates if requested and configured
    let benchmarks: BenchmarkCandidate[] = [];
    if (useBenchmarks && isGoogleDriveConfigured()) {
      try {
        benchmarks = await fetchBenchmarkCandidates();
        // Limit to top 5 benchmarks (Final Round first) to keep prompt manageable
        benchmarks = benchmarks.slice(0, 5);
      } catch (err) {
        console.warn("Could not fetch benchmarks, proceeding without:", err);
      }
    }

    // Run the evaluation
    const evaluation = await evaluateResume(resumeText, criteria, benchmarks);

    return NextResponse.json({ success: true, evaluation });
  } catch (error) {
    console.error("Evaluation error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Evaluation failed unexpectedly",
      },
      { status: 500 }
    );
  }
}
