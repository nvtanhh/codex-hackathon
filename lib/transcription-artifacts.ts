import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { AppError } from "@/lib/errors";
import type { TranscribeAudioResult } from "@/lib/openai";

type TranscriptionArtifactInput = {
  status: "success" | "failed";
  startedAt: Date;
  completedAt: Date;
  file: {
    name: string;
    type: string;
    size: number;
  };
  result?: TranscribeAudioResult;
  error?: unknown;
};

export type TranscriptionArtifactRef = {
  absolutePath: string;
  relativePath: string;
};

const OUTPUT_ROOT = "test-output/transcriptions";

export async function saveTranscriptionArtifact(input: TranscriptionArtifactInput): Promise<TranscriptionArtifactRef> {
  const root = path.join(process.cwd(), OUTPUT_ROOT);
  await mkdir(root, { recursive: true });

  const id = randomUUID().slice(0, 8);
  const timestamp = input.startedAt.toISOString().replace(/[:.]/g, "-");
  const safeName = slugify(input.file.name.replace(/\.[^.]+$/, "")) || "audio";
  const relativePath = path.join(OUTPUT_ROOT, `${timestamp}-${safeName}-${id}.json`);
  const absolutePath = path.join(process.cwd(), relativePath);

  const artifact = {
    schema_version: 1,
    kind: "openai_audio_transcription_test_artifact",
    status: input.status,
    started_at: input.startedAt.toISOString(),
    completed_at: input.completedAt.toISOString(),
    duration_ms: input.completedAt.getTime() - input.startedAt.getTime(),
    file: input.file,
    result: input.result
      ? {
          transcript: input.result.transcript,
          warnings: input.result.warnings,
          attempts: input.result.attempts
        }
      : undefined,
    error: input.error ? serializeArtifactError(input.error) : undefined
  };

  await writeFile(absolutePath, `${JSON.stringify(artifact, null, 2)}\n`, "utf8");

  return {
    absolutePath,
    relativePath
  };
}

function serializeArtifactError(error: unknown) {
  if (error instanceof AppError) {
    return {
      code: error.code,
      message: error.message,
      status: error.status,
      details: error.details
    };
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message
    };
  }

  return error;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
