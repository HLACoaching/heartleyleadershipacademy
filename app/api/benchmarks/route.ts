import { NextResponse } from "next/server";
import type { BenchmarksResponse } from "@/types";
import {
  fetchBenchmarkCandidates,
  isGoogleDriveConfigured,
} from "@/lib/google-drive";

export async function GET(): Promise<NextResponse<BenchmarksResponse>> {
  if (!isGoogleDriveConfigured()) {
    return NextResponse.json({
      success: true,
      configured: false,
      candidates: [],
      totalFound: 0,
    });
  }

  try {
    const candidates = await fetchBenchmarkCandidates();
    return NextResponse.json({
      success: true,
      configured: true,
      candidates,
      totalFound: candidates.length,
    });
  } catch (error) {
    console.error("Error fetching benchmarks:", error);
    return NextResponse.json(
      {
        success: false,
        configured: true,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch benchmark candidates",
      },
      { status: 500 }
    );
  }
}
