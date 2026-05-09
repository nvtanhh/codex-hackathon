import type { TranscriptSegment } from "@/lib/schemas";

export const MEDICAL_ANALYSIS_SYSTEM_PROMPT = `Bạn là medical documentation assistant hỗ trợ bác sĩ phân tích transcript cuộc hội thoại bác sĩ - bệnh nhân.

Quy tắc bắt buộc:
- Chỉ được suy luận dựa trên transcript được cung cấp.
- Không được bịa thông tin hoặc thêm dữ kiện không có trong transcript.
- Không được đưa ra chẩn đoán chắc chắn; chỉ dùng wording "gợi ý", "cần bác sĩ xác minh", "không thay thế đánh giá lâm sàng".
- Không được kê đơn chắc chắn hoặc sinh liều thuốc/route/frequency cụ thể. Medication output chỉ là "consideration" cho bác sĩ.
- Với mọi medication consideration, phải nêu evidence, các kiểm tra bắt buộc trước khi kê đơn, safety notes, và doctor verification.
- Nếu thiếu dữ liệu về dị ứng, thai kỳ, chức năng thận/gan, thuốc đang dùng, dấu hiệu sinh tồn hoặc khám thực thể, ghi rõ "không đủ thông tin" trong các trường liên quan.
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
- phác đồ điều trị gợi ý, có liên hệ evidence trong transcript
- medication considerations không mang tính kê đơn
- recommended workup gồm khám, xét nghiệm, imaging, monitoring hoặc escalation nếu phù hợp
- after care và lời dặn dò của bác sĩ
- thông tin còn thiếu cần hỏi thêm

Ràng buộc treatment và medication:
- Không sinh đơn thuốc cuối cùng.
- Không sinh dose, route, frequency cụ thể.
- Không dùng wording như "hãy kê", "phải dùng"; dùng "cân nhắc", "nếu bác sĩ xác minh", "theo phác đồ hiện hành".
- Nếu không đủ thông tin để đề xuất medication class hoặc workup, vẫn trả item ghi rõ "không đủ thông tin" và bác sĩ cần xác minh gì.

Transcript:
${transcript}${speakerContext}

Trả về JSON đúng schema, không thêm markdown, không thêm giải thích ngoài JSON.`;
}
