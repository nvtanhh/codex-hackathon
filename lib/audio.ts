import {
  DEFAULT_MAX_AUDIO_MB,
  SUPPORTED_AUDIO_EXTENSIONS,
  SUPPORTED_AUDIO_MIME_TYPES
} from "@/lib/constants";
import { AppError } from "@/lib/errors";
import type { SpeakerRole, TranscriptSegment } from "@/lib/schemas";

export function getMaxAudioBytes() {
  const parsed = Number(process.env.MAX_AUDIO_MB ?? DEFAULT_MAX_AUDIO_MB);
  const maxMb = Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX_AUDIO_MB;
  return maxMb * 1024 * 1024;
}

export function getMaxAudioMbLabel() {
  return Math.round(getMaxAudioBytes() / 1024 / 1024);
}

export function validateAudioFile(file: File) {
  if (!file) {
    throw new AppError("missing_audio_file", "Vui lòng chọn một file audio.", 400);
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const hasSupportedExtension = SUPPORTED_AUDIO_EXTENSIONS.includes(
    extension as (typeof SUPPORTED_AUDIO_EXTENSIONS)[number]
  );
  const hasSupportedMime = file.type ? SUPPORTED_AUDIO_MIME_TYPES.has(file.type) : false;

  if (!hasSupportedExtension && !hasSupportedMime) {
    throw new AppError(
      "unsupported_file_type",
      "Định dạng file không hỗ trợ. Vui lòng dùng mp3, wav, m4a hoặc webm.",
      415,
      { fileType: file.type || "unknown", fileName: file.name }
    );
  }

  const maxBytes = getMaxAudioBytes();
  if (file.size > maxBytes) {
    throw new AppError(
      "file_too_large",
      `File quá lớn. Dung lượng tối đa là ${getMaxAudioMbLabel()}MB.`,
      413,
      { fileSize: file.size, maxBytes }
    );
  }
}

export function inferSpeakerRole(originalSpeaker: string | undefined, text: string): SpeakerRole {
  const speaker = normalizeVietnamese(originalSpeaker ?? "");
  const normalizedText = normalizeVietnamese(text);

  if (/(doctor|physician|clinician|bac si|bs|dr)/.test(speaker)) {
    return "Doctor";
  }

  if (/(patient|benh nhan|nguoi benh)/.test(speaker)) {
    return "Patient";
  }

  const doctorSignals = [
    "toi se ke",
    "toi ke",
    "anh chi bi",
    "chi bi",
    "anh bi",
    "bac bi",
    "trieu chung",
    "can xet nghiem",
    "tai kham",
    "uống thuốc này",
    "dung thuoc",
    "nen",
    "toi can kham",
    "huyet ap"
  ];

  const patientSignals = [
    "toi bi",
    "em bi",
    "chau bi",
    "con bi",
    "da",
    "vang",
    "khong a",
    "dau",
    "met",
    "kho tho",
    "toi uong",
    "em uong",
    "bi tu",
    "kho chiu"
  ];

  const doctorScore = doctorSignals.filter((signal) => normalizedText.includes(signal)).length;
  const patientScore = patientSignals.filter((signal) => normalizedText.includes(signal)).length;

  if (doctorScore > patientScore && doctorScore > 0) {
    return "Doctor";
  }

  if (patientScore > doctorScore && patientScore > 0) {
    return "Patient";
  }

  return "Unknown";
}

export function normalizeTranscriptText(segments: TranscriptSegment[], rawText: string) {
  if (!segments.length) {
    return rawText.trim();
  }

  return segments.map((segment) => `${segment.speaker}: ${segment.text.trim()}`).join("\n");
}

function normalizeVietnamese(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}
