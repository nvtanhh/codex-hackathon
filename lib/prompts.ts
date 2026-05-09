import type { TranscriptSegment } from "@/lib/schemas";

export const MEDICAL_ANALYSIS_SYSTEM_PROMPT = `Bạn là medical documentation assistant hỗ trợ bác sĩ phân tích transcript cuộc hội thoại bác sĩ - bệnh nhân.

Quy tắc bắt buộc:
- Chỉ được suy luận dựa trên transcript được cung cấp.
- Không được bịa thông tin hoặc thêm dữ kiện không có trong transcript.
- Không được đưa ra chẩn đoán chắc chắn; chỉ dùng wording "gợi ý", "cần bác sĩ xác minh", "không thay thế đánh giá lâm sàng".
- Nếu transcript thiếu dữ liệu, ghi rõ "không đủ thông tin".
- Mỗi insight quan trọng phải có evidence hoặc quote từ transcript.
- Luôn đánh dấu các điểm cần bác sĩ xác minh.
- Output phải là JSON hợp lệ đúng schema yêu cầu.
- Luôn thêm đúng safety disclaimer theo schema.`;

export function buildMedicalAnalysisUserPrompt(transcript: string, segments?: TranscriptSegment[]) {
  const speakerContext = segments?.length
    ? `\n\nSpeaker segments normalized by the app:\n${segments
        .map((segment, index) => {
          const time =
            typeof segment.start === "number" && typeof segment.end === "number"
              ? ` [${segment.start.toFixed(1)}s-${segment.end.toFixed(1)}s]`
              : "";
          return `${index + 1}. ${segment.speaker}${time}: ${segment.text}`;
        })
        .join("\n")}`
    : "";

  return `Dưới đây là transcript cuộc hội thoại bác sĩ - bệnh nhân. Hãy phân tích và trích xuất:
- triệu chứng
- thói quen hoặc yếu tố có thể dẫn đến triệu chứng
- tiền sử bệnh án
- critical points hoặc symptoms bác sĩ có thể đã bỏ sót
- chẩn đoán gợi ý để bác sĩ verify
- phác đồ điều trị gợi ý
- after care và lời dặn dò của bác sĩ
- thông tin còn thiếu cần hỏi thêm

Transcript:
${transcript}${speakerContext}

Trả về JSON đúng schema, không thêm markdown, không thêm giải thích ngoài JSON.`;
}
