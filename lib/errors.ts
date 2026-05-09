import { NextResponse } from "next/server";

export type ApiErrorCode =
  | "missing_api_key"
  | "missing_audio_file"
  | "unsupported_file_type"
  | "file_too_large"
  | "transcription_failed"
  | "missing_transcript"
  | "analysis_failed"
  | "json_validation_failed"
  | "bad_request";

export class AppError extends Error {
  code: ApiErrorCode;
  status: number;
  details?: unknown;

  constructor(code: ApiErrorCode, message: string, status = 400, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function apiError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          details: error.details
        }
      },
      { status: error.status }
    );
  }

  console.error(error);

  return NextResponse.json(
    {
      error: {
        code: "bad_request",
        message: "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại."
      }
    },
    { status: 500 }
  );
}
