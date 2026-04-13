import { NextRequest, NextResponse } from "next/server";
import type { PresentationRequest, PresentationResponse } from "@/types";
import { generatePresentation } from "@/lib/anthropic";

export async function POST(
  request: NextRequest
): Promise<NextResponse<PresentationResponse>> {
  try {
    const body = (await request.json()) as PresentationRequest;
    const { evaluation, criteria, preparedBy } = body;

    if (!evaluation || !criteria) {
      return NextResponse.json(
        { success: false, error: "Evaluation and criteria are required" },
        { status: 400 }
      );
    }

    const presentation = await generatePresentation(
      evaluation,
      criteria,
      preparedBy ?? "Heartley Leadership Academy"
    );

    return NextResponse.json({ success: true, presentation });
  } catch (error) {
    console.error("Presentation generation error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate presentation",
      },
      { status: 500 }
    );
  }
}
