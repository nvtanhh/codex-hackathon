import { NextResponse } from "next/server";
import { validateAudioFile } from "@/lib/audio";
import { apiError, AppError } from "@/lib/errors";
import { transcribeAudio } from "@/lib/openai";
import { saveTranscriptionArtifact } from "@/lib/transcription-artifacts";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  let audioMetadata: { name: string; type: string; size: number } | undefined;
  let transcribeStartedAt: Date | undefined;

  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("multipart/form-data")) {
      throw new AppError("missing_audio_file", "Vui lòng upload file audio bằng multipart/form-data.", 400);
    }

    const formData = await request.formData();
    const audio = formData.get("audio");

    if (!(audio instanceof File)) {
      throw new AppError("missing_audio_file", "Vui lòng upload file audio.", 400);
    }

    validateAudioFile(audio);
    audioMetadata = {
      name: audio.name,
      type: audio.type || "unknown",
      size: audio.size
    };

    transcribeStartedAt = new Date();
    const result = await transcribeAudio(audio);
    const transcribeCompletedAt = new Date();
    const artifact = await trySaveArtifact({
      status: "success",
      startedAt: transcribeStartedAt,
      completedAt: transcribeCompletedAt,
      file: audioMetadata,
      result
    });
    const clientResult = {
      transcript: result.transcript,
      warnings: result.warnings
    };

    return NextResponse.json({
      ...clientResult,
      artifact: artifact ? { path: artifact.relativePath } : undefined
    });
  } catch (error) {
    if (audioMetadata && transcribeStartedAt) {
      await trySaveArtifact({
        status: "failed",
        startedAt: transcribeStartedAt,
        completedAt: new Date(),
        file: audioMetadata,
        error
      });
    }

    return apiError(error);
  }
}

async function trySaveArtifact(input: Parameters<typeof saveTranscriptionArtifact>[0]) {
  try {
    return await saveTranscriptionArtifact(input);
  } catch (error) {
    console.error("Failed to save transcription test artifact", error);
    return undefined;
  }
}
