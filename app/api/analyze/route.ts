import { NextResponse } from "next/server";
import { apiError, AppError } from "@/lib/errors";
import { analyzeTranscript } from "@/lib/openai";
import { AnalyzeRequestSchema, TranscriptSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => {
      throw new AppError("bad_request", "Request JSON không hợp lệ.", 400);
    });

    const parsed = AnalyzeRequestSchema.safeParse(body);

    if (!parsed.success) {
      const hasTranscriptIssue = parsed.error.issues.some((issue) => issue.path[0] === "transcript");
      throw new AppError(
        hasTranscriptIssue ? "missing_transcript" : "bad_request",
        hasTranscriptIssue ? "Transcript bị thiếu hoặc quá ngắn." : "Request phân tích không hợp lệ.",
        400,
        parsed.error.flatten()
      );
    }

    const transcript = TranscriptSchema.parse({
      text: parsed.data.transcript,
      segments: parsed.data.segments ?? [],
      source: parsed.data.segments?.length ? "diarized" : "raw"
    });

    const report = await analyzeTranscript(transcript);

    return NextResponse.json(report);
  } catch (error) {
    return apiError(error);
  }
}
