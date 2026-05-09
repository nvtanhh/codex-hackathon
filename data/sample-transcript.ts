import type { Transcript } from "@/lib/schemas";

export const sampleTranscript: Transcript = {
  source: "raw",
  text: `Doctor: Chào chị, hôm nay chị đến khám vì vấn đề gì?
Patient: Dạ em bị đau đầu và chóng mặt khoảng ba ngày nay, nhất là buổi sáng khi ngủ dậy.
Doctor: Mức độ đau đầu của chị như thế nào, có buồn nôn hoặc nhìn mờ không?
Patient: Đau khoảng 6 trên 10, có buồn nôn nhẹ nhưng không nôn. Đôi lúc em thấy tim đập nhanh.
Doctor: Chị có sốt, yếu tay chân, nói khó hoặc đau ngực không?
Patient: Em không sốt, không yếu tay chân, không nói khó. Nhưng có một lần hơi tức ngực khi leo cầu thang.
Doctor: Trước đây chị có bệnh nền hoặc đang dùng thuốc gì không?
Patient: Em bị tăng huyết áp, nhưng mấy tuần gần đây em hay quên uống thuốc. Em cũng uống cà phê đậm mỗi sáng và ngủ chỉ khoảng 5 tiếng.
Doctor: Huyết áp gần đây đo được bao nhiêu?
Patient: Hôm qua em đo ở nhà là 155 trên 95.
Doctor: Tôi sẽ kiểm tra huyết áp, khám thần kinh cơ bản và cân nhắc xét nghiệm thêm. Chị cần uống thuốc đều, giảm cà phê, ngủ đủ hơn và tái khám nếu đau đầu tăng, đau ngực, khó thở hoặc yếu liệt.`,
  segments: [
    {
      speaker: "Doctor",
      text: "Chào chị, hôm nay chị đến khám vì vấn đề gì?"
    },
    {
      speaker: "Patient",
      text: "Dạ em bị đau đầu và chóng mặt khoảng ba ngày nay, nhất là buổi sáng khi ngủ dậy."
    },
    {
      speaker: "Doctor",
      text: "Mức độ đau đầu của chị như thế nào, có buồn nôn hoặc nhìn mờ không?"
    },
    {
      speaker: "Patient",
      text: "Đau khoảng 6 trên 10, có buồn nôn nhẹ nhưng không nôn. Đôi lúc em thấy tim đập nhanh."
    },
    {
      speaker: "Doctor",
      text: "Chị có sốt, yếu tay chân, nói khó hoặc đau ngực không?"
    },
    {
      speaker: "Patient",
      text: "Em không sốt, không yếu tay chân, không nói khó. Nhưng có một lần hơi tức ngực khi leo cầu thang."
    },
    {
      speaker: "Doctor",
      text: "Trước đây chị có bệnh nền hoặc đang dùng thuốc gì không?"
    },
    {
      speaker: "Patient",
      text: "Em bị tăng huyết áp, nhưng mấy tuần gần đây em hay quên uống thuốc. Em cũng uống cà phê đậm mỗi sáng và ngủ chỉ khoảng 5 tiếng."
    },
    {
      speaker: "Doctor",
      text: "Huyết áp gần đây đo được bao nhiêu?"
    },
    {
      speaker: "Patient",
      text: "Hôm qua em đo ở nhà là 155 trên 95."
    },
    {
      speaker: "Doctor",
      text: "Tôi sẽ kiểm tra huyết áp, khám thần kinh cơ bản và cân nhắc xét nghiệm thêm. Chị cần uống thuốc đều, giảm cà phê, ngủ đủ hơn và tái khám nếu đau đầu tăng, đau ngực, khó thở hoặc yếu liệt."
    }
  ]
};
