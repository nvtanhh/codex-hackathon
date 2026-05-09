import { NextResponse } from "next/server";
import { validateAudioFile } from "@/lib/audio";
import { apiError, AppError } from "@/lib/errors";
import { transcribeAudio } from "@/lib/openai";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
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

    const result = await transcribeAudio(audio);

    return NextResponse.json(result);
  } catch (error) {
    return apiError(error);
  }
}
