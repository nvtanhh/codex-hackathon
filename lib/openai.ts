import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { AppError } from "@/lib/errors";
import { MedicalReportSchema, type MedicalReport, type Transcript } from "@/lib/schemas";
import { inferSpeakerRole, normalizeTranscriptText } from "@/lib/audio";
import { buildMedicalAnalysisUserPrompt, MEDICAL_ANALYSIS_SYSTEM_PROMPT } from "@/lib/prompts";

let cachedClient: OpenAI | null = null;

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new AppError(
      "missing_api_key",
      "OPENAI_API_KEY chưa được cấu hình. Vui lòng tạo .env.local từ .env.example.",
      500
    );
  }

  if (!cachedClient) {
    cachedClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  return cachedClient;
}

type RawDiarizedSegment = {
  speaker?: string;
  text?: string;
  start?: number;
  end?: number;
};

type RawTranscriptionResponse = {
  text?: string;
  segments?: RawDiarizedSegment[];
};

export type TranscriptionAttemptLog = {
  model: string;
  responseFormat: string;
  status: "success" | "failed";
  startedAt: string;
  completedAt: string;
  durationMs: number;
  source?: Transcript["source"];
  response?: unknown;
  error?: unknown;
};

export type TranscribeAudioResult = {
  transcript: Transcript;
  warnings: string[];
  attempts: TranscriptionAttemptLog[];
};

export async function transcribeAudio(file: File): Promise<TranscribeAudioResult> {
  const client = getOpenAIClient();
  const primaryModel = process.env.OPENAI_TRANSCRIBE_MODEL ?? "gpt-4o-transcribe-diarize";
  const fallbackModel = process.env.OPENAI_TRANSCRIBE_FALLBACK_MODEL ?? "gpt-4o-transcribe";
  const language = process.env.OPENAI_TRANSCRIBE_LANGUAGE ?? "vi";
  const primaryTimeoutMs = getEnvNumber("OPENAI_TRANSCRIBE_PRIMARY_TIMEOUT_MS", 45_000);
  const fallbackTimeoutMs = getEnvNumber("OPENAI_TRANSCRIBE_FALLBACK_TIMEOUT_MS", 240_000);
  const warnings: string[] = [];
  const attempts: TranscriptionAttemptLog[] = [];
  const primaryResponseFormat = primaryModel.includes("diarize") ? "diarized_json" : "json";
  const primarySource = primaryModel.includes("diarize") ? "diarized" : "raw";
  const primaryStartedAt = new Date();

  try {
    const response = (await client.audio.transcriptions.create(
      {
        file,
        model: primaryModel,
        response_format: primaryResponseFormat,
        chunking_strategy: primaryModel.includes("diarize") ? "auto" : undefined,
        language: primaryModel.includes("diarize") ? undefined : language
      } as never,
      { timeout: primaryTimeoutMs }
    )) as RawTranscriptionResponse;

    attempts.push(
      buildAttemptLog({
        model: primaryModel,
        responseFormat: primaryResponseFormat,
        source: primarySource,
        startedAt: primaryStartedAt,
        status: "success",
        response
      })
    );

    const transcript = normalizeTranscriptionResponse(response, primarySource);
    return { transcript, warnings, attempts };
  } catch (error) {
    attempts.push(
      buildAttemptLog({
        model: primaryModel,
        responseFormat: primaryResponseFormat,
        source: primarySource,
        startedAt: primaryStartedAt,
        status: "failed",
        error
      })
    );

    if (!primaryModel.includes("diarize")) {
      throw new AppError("transcription_failed", "Transcription failed. Vui lòng thử lại.", 502, { attempts });
    }

    warnings.push("Không thể dùng diarization trong thời gian cho phép, hệ thống đã fallback sang transcript raw.");

    const fallbackStartedAt = new Date();
    try {
      const fallback = (await client.audio.transcriptions.create(
        {
          file,
          model: fallbackModel,
          response_format: "json",
          language
        } as never,
        { timeout: fallbackTimeoutMs }
      )) as RawTranscriptionResponse;

      attempts.push(
        buildAttemptLog({
          model: fallbackModel,
          responseFormat: "json",
          source: "fallback_raw",
          startedAt: fallbackStartedAt,
          status: "success",
          response: fallback
        })
      );

      return {
        transcript: normalizeTranscriptionResponse(fallback, "fallback_raw"),
        warnings,
        attempts
      };
    } catch (fallbackError) {
      attempts.push(
        buildAttemptLog({
          model: fallbackModel,
          responseFormat: "json",
          source: "fallback_raw",
          startedAt: fallbackStartedAt,
          status: "failed",
          error: fallbackError
        })
      );

      throw new AppError(
        "transcription_failed",
        "Transcription failed. Vui lòng kiểm tra file audio và thử lại.",
        502,
        { attempts }
      );
    }
  }
}

export async function analyzeTranscript(transcript: Transcript): Promise<MedicalReport> {
  const client = getOpenAIClient();
  const model = process.env.OPENAI_ANALYSIS_MODEL ?? "gpt-5.5";

  try {
    const response = await client.responses.parse({
      model,
      input: [
        {
          role: "system",
          content: MEDICAL_ANALYSIS_SYSTEM_PROMPT
        },
        {
          role: "user",
          content: buildMedicalAnalysisUserPrompt(transcript.text, transcript.segments)
        }
      ],
      reasoning: {
        effort: "medium"
      },
      text: {
        format: zodTextFormat(MedicalReportSchema, "medical_report")
      }
    } as never);

    const parsed = (response as { output_parsed?: unknown }).output_parsed;
    if (!parsed) {
      throw new AppError("json_validation_failed", "LLM không trả về JSON hợp lệ theo schema.", 502);
    }

    const validation = MedicalReportSchema.safeParse(parsed);
    if (!validation.success) {
      throw new AppError("json_validation_failed", "JSON analysis không đúng schema.", 502, validation.error.flatten());
    }

    return validation.data;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("analysis_failed", "LLM analysis failed. Vui lòng thử lại.", 502, serializeError(error));
  }
}

function normalizeTranscriptionResponse(response: RawTranscriptionResponse, source: Transcript["source"]): Transcript {
  const rawText = response.text?.trim() ?? "";
  const segments =
    response.segments
      ?.filter((segment) => segment.text?.trim())
      .map((segment) => ({
        speaker: inferSpeakerRole(segment.speaker, segment.text ?? ""),
        originalSpeaker: segment.speaker,
        text: segment.text?.trim() ?? "",
        start: segment.start,
        end: segment.end
      })) ?? [];

  return {
    text: normalizeTranscriptText(segments, rawText),
    segments,
    source
  };
}

function serializeError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message
    };
  }

  return error;
}

function getEnvNumber(name: string, fallback: number) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function buildAttemptLog({
  model,
  responseFormat,
  status,
  source,
  startedAt,
  response,
  error
}: {
  model: string;
  responseFormat: string;
  status: TranscriptionAttemptLog["status"];
  source: Transcript["source"];
  startedAt: Date;
  response?: unknown;
  error?: unknown;
}): TranscriptionAttemptLog {
  const completedAt = new Date();

  return {
    model,
    responseFormat,
    status,
    source,
    startedAt: startedAt.toISOString(),
    completedAt: completedAt.toISOString(),
    durationMs: completedAt.getTime() - startedAt.getTime(),
    ...(response ? { response } : {}),
    ...(error ? { error: serializeError(error) } : {})
  };
}
