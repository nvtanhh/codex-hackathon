export const SUPPORTED_AUDIO_EXTENSIONS = ["mp3", "wav", "m4a", "webm"] as const;

export const SUPPORTED_AUDIO_MIME_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/m4a",
  "audio/mp4",
  "audio/x-m4a",
  "audio/webm",
  "video/webm"
]);

export const DEFAULT_MAX_AUDIO_MB = 25;

export const SAFETY_DISCLAIMER =
  "Kết quả này chỉ hỗ trợ bác sĩ tham khảo, không thay thế chẩn đoán hoặc quyết định điều trị lâm sàng.";
