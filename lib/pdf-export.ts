import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, PDFPage, PDFFont, rgb } from "pdf-lib";
import type { ExportPdfRequest, MedicalReport, PatientInfo, Transcript } from "@/lib/schemas";

type PdfFonts = {
  regular: PDFFont;
  bold: PDFFont;
};

type DrawTextBoxOptions = {
  page: PDFPage;
  fonts: PdfFonts;
  text: string;
  x: number;
  y: number;
  width: number;
  maxLines: number;
  size?: number;
  lineHeight?: number;
  bold?: boolean;
};

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_X = 54;
const BLACK = rgb(0, 0, 0);

export async function generateOutpatientPdf({ report, patient, transcript }: ExportPdfRequest) {
  const templateBytes = await readFile(path.join(process.cwd(), "ngoai_tru.pdf"));
  const regularFontBytes = await readFile(path.join(process.cwd(), "assets/fonts/NotoSans-Regular.ttf"));
  const boldFontBytes = await readFile(path.join(process.cwd(), "assets/fonts/NotoSans-Bold.ttf"));

  const pdfDoc = await PDFDocument.load(templateBytes);
  pdfDoc.registerFontkit(fontkit);

  const fonts = {
    regular: await pdfDoc.embedFont(regularFontBytes, { subset: true }),
    bold: await pdfDoc.embedFont(boldFontBytes, { subset: true })
  };

  const [pageOne, pageTwo] = pdfDoc.getPages();
  const appendix: Array<{ title: string; text: string }> = [];

  drawPatientInfo(pageOne, fonts, patient);
  fillTemplatePageOne(pageOne, fonts, report, appendix);
  fillTemplatePageTwo(pageTwo, fonts, report, patient, appendix);
  drawAppendix(pdfDoc, fonts, report, patient, transcript, appendix);

  return pdfDoc.save();
}

function drawPatientInfo(page: PDFPage, fonts: PdfFonts, patient: PatientInfo) {
  drawLine(page, fonts, patient.department, 272, 716, 145, 10);
  drawLine(page, fonts, patient.outpatientNumber, 487, 716, 70, 9);
  drawLine(page, fonts, patient.recordNumber, 487, 700, 70, 9);
  drawLine(page, fonts, patient.fullName?.toUpperCase(), 158, 670, 165, 10);
  drawLine(page, fonts, formatDate(patient.dateOfBirth), 389, 670, 126, 9);
  drawLine(page, fonts, patient.age, 527, 670, 28, 9);
  drawLine(page, fonts, patient.address, 168, 618, 370, 8.5);
  drawLine(page, fonts, patient.phone, 362, 543, 155, 9);
  drawLine(page, fonts, formatVisitDate(patient.visitDateTime), 184, 528, 180, 8.5);
  drawLine(page, fonts, patient.doctorName, 420, 48, 112, 9);

  if (patient.gender === "male") {
    drawCheck(page, fonts, 163, 651);
  }
  if (patient.gender === "female") {
    drawCheck(page, fonts, 234, 651);
  }

  const insuranceX: Record<NonNullable<PatientInfo["insuranceType"]>, number | undefined> = {
    bhyt: 392,
    fee: 452,
    exempt: 506,
    other: 565,
    unknown: undefined
  };
  const insurancePosition = insuranceX[patient.insuranceType ?? "unknown"];
  if (typeof insurancePosition === "number") {
    drawCheck(page, fonts, insurancePosition, 586);
  }
}

function fillTemplatePageOne(
  page: PDFPage,
  fonts: PdfFonts,
  report: MedicalReport,
  appendix: Array<{ title: string; text: string }>
) {
  collectOverflow(
    appendix,
    "II. Lý do vào viện",
    drawTextBox({
      page,
      fonts,
      text: buildChiefComplaint(report),
      x: 178,
      y: 496,
      width: 380,
      maxLines: 1,
      size: 8.2
    })
  );

  collectOverflow(
    appendix,
    "III. Quá trình bệnh lý",
    drawTextBox({
      page,
      fonts,
      text: `${report.summary}\n${formatSymptoms(report)}`,
      x: 168,
      y: 466,
      width: 386,
      maxLines: 3,
      size: 8
    })
  );

  collectOverflow(
    appendix,
    "III. Tiền sử bệnh",
    drawTextBox({
      page,
      fonts,
      text: formatMedicalHistory(report),
      x: 145,
      y: 398,
      width: 405,
      maxLines: 1,
      size: 8
    })
  );

  collectOverflow(
    appendix,
    "IV. Khám bệnh",
    drawTextBox({
      page,
      fonts,
      text: buildExamSummary(report),
      x: 132,
      y: 348,
      width: 318,
      maxLines: 3,
      size: 8
    })
  );

  collectOverflow(
    appendix,
    "Tóm tắt kết quả cận lâm sàng / workup gợi ý",
    drawTextBox({
      page,
      fonts,
      text: `Workup gợi ý, chưa phải kết quả đã thực hiện: ${formatRecommendedWorkup(report)}`,
      x: 224,
      y: 231,
      width: 330,
      maxLines: 2,
      size: 8
    })
  );

  collectOverflow(
    appendix,
    "Chẩn đoán ban đầu",
    drawTextBox({
      page,
      fonts,
      text: formatDiagnoses(report),
      x: 176,
      y: 198,
      width: 375,
      maxLines: 1,
      size: 8
    })
  );

  collectOverflow(
    appendix,
    "Đã xử lý",
    drawTextBox({
      page,
      fonts,
      text: `${formatTreatmentPlans(report)}\n${formatMedicationConsiderations(report)}`,
      x: 198,
      y: 181,
      width: 355,
      maxLines: 4,
      size: 7.8
    })
  );
}

function fillTemplatePageTwo(
  page: PDFPage,
  fonts: PdfFonts,
  report: MedicalReport,
  patient: PatientInfo,
  appendix: Array<{ title: string; text: string }>
) {
  drawLine(page, fonts, patient.fullName, 112, 740, 126, 9);
  drawLine(page, fonts, patient.fullName, 432, 740, 122, 9);
  drawLine(page, fonts, patient.doctorName, 470, 93, 98, 9);

  collectOverflow(
    appendix,
    "Tổng kết: Quá trình bệnh lý và diễn biến lâm sàng",
    drawTextBox({
      page,
      fonts,
      text: `${report.summary}\n${formatCriticalFlags(report)}`,
      x: 78,
      y: 681,
      width: 475,
      maxLines: 10,
      size: 8.2
    })
  );

  collectOverflow(
    appendix,
    "Tóm tắt xét nghiệm / workup gợi ý",
    drawTextBox({
      page,
      fonts,
      text: `Workup gợi ý, chưa phải kết quả đã thực hiện:\n${formatRecommendedWorkup(report)}`,
      x: 78,
      y: 522,
      width: 475,
      maxLines: 5,
      size: 8
    })
  );

  drawTextBox({
    page,
    fonts,
    text: "Gợi ý cần bác sĩ xác minh: " + formatDiagnoses(report),
    x: 138,
    y: 421,
    width: 360,
    maxLines: 1,
    size: 8
  });
  drawTextBox({
    page,
    fonts,
    text: "không đủ thông tin / chưa xác định trong transcript",
    x: 190,
    y: 405,
    width: 305,
    maxLines: 1,
    size: 8
  });

  collectOverflow(
    appendix,
    "Phương pháp điều trị",
    drawTextBox({
      page,
      fonts,
      text: `${formatTreatmentPlans(report)}\n${formatMedicationConsiderations(report)}`,
      x: 210,
      y: 389,
      width: 344,
      maxLines: 5,
      size: 7.8
    })
  );

  drawTextBox({
    page,
    fonts,
    text: "không đủ thông tin / cần bác sĩ đánh giá trực tiếp",
    x: 246,
    y: 304,
    width: 308,
    maxLines: 4,
    size: 8
  });

  collectOverflow(
    appendix,
    "Hướng điều trị và chế độ tiếp theo",
    drawTextBox({
      page,
      fonts,
      text: `${formatAfterCare(report)}\n${formatMissingInformation(report)}`,
      x: 246,
      y: 210,
      width: 308,
      maxLines: 5,
      size: 7.8
    })
  );
}

function drawAppendix(
  pdfDoc: PDFDocument,
  fonts: PdfFonts,
  report: MedicalReport,
  patient: PatientInfo,
  transcript: Transcript | undefined,
  overflowSections: Array<{ title: string; text: string }>
) {
  const sections = [
    {
      title: "PHỤ LỤC AI - THÔNG TIN HÀNH CHÍNH",
      text: [
        `Họ tên: ${valueOrUnknown(patient.fullName)}`,
        `Ngày sinh/tuổi: ${valueOrUnknown(formatDate(patient.dateOfBirth))} / ${valueOrUnknown(patient.age)}`,
        `Giới: ${formatGender(patient.gender)}`,
        `Địa chỉ: ${valueOrUnknown(patient.address)}`,
        `Số điện thoại: ${valueOrUnknown(patient.phone)}`,
        `Khoa: ${valueOrUnknown(patient.department)}`,
        `Bác sĩ: ${valueOrUnknown(patient.doctorName)}`,
        `Ngày giờ khám: ${valueOrUnknown(formatVisitDate(patient.visitDateTime))}`
      ].join("\n")
    },
    {
      title: "PHỤ LỤC AI - NỘI DUNG TRÀN TỪ MẪU",
      text: overflowSections.length
        ? overflowSections.map((section) => `${section.title}:\n${section.text}`).join("\n\n")
        : "Không có nội dung tràn từ vùng mẫu."
    },
    { title: "TÓM TẮT", text: report.summary },
    { title: "TRIỆU CHỨNG", text: formatSymptoms(report, true) },
    { title: "YẾU TỐ / THÓI QUEN LIÊN QUAN", text: formatHabits(report) },
    { title: "TIỀN SỬ", text: formatMedicalHistory(report, true) },
    { title: "CRITICAL FLAGS", text: formatCriticalFlags(report, true) },
    { title: "CHẨN ĐOÁN GỢI Ý CẦN XÁC MINH", text: formatDiagnoses(report, true) },
    { title: "PHÁC ĐỒ / HƯỚNG XỬ TRÍ GỢI Ý", text: formatTreatmentPlans(report, true) },
    { title: "MEDICATION CONSIDERATIONS - KHÔNG PHẢI ĐƠN THUỐC", text: formatMedicationConsiderations(report, true) },
    { title: "RECOMMENDED WORKUP - GỢI Ý, CHƯA PHẢI KẾT QUẢ ĐÃ THỰC HIỆN", text: formatRecommendedWorkup(report, true) },
    { title: "DẶN DÒ SAU KHÁM", text: formatAfterCare(report, true) },
    { title: "THÔNG TIN CÒN THIẾU", text: formatMissingInformation(report, true) },
    { title: "TRANSCRIPT", text: transcript?.text ?? "không đủ thông tin" },
    { title: "DISCLAIMER", text: report.safety_disclaimer }
  ];

  let page = addAppendixPage(pdfDoc, fonts, 1);
  let y = PAGE_HEIGHT - 72;
  let pageNumber = 1;

  for (const section of sections) {
    const titleHeight = 18;
    if (y < 105) {
      pageNumber += 1;
      page = addAppendixPage(pdfDoc, fonts, pageNumber);
      y = PAGE_HEIGHT - 72;
    }

    page.drawText(section.title, {
      x: MARGIN_X,
      y,
      size: 10,
      font: fonts.bold,
      color: BLACK
    });
    y -= titleHeight;

    const lines = wrapText(section.text, fonts.regular, 8.6, PAGE_WIDTH - MARGIN_X * 2);
    for (const line of lines) {
      if (y < 56) {
        pageNumber += 1;
        page = addAppendixPage(pdfDoc, fonts, pageNumber);
        y = PAGE_HEIGHT - 72;
      }
      page.drawText(line, {
        x: MARGIN_X,
        y,
        size: 8.6,
        font: fonts.regular,
        color: BLACK
      });
      y -= 12;
    }
    y -= 10;
  }
}

function addAppendixPage(pdfDoc: PDFDocument, fonts: PdfFonts, pageNumber: number) {
  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

  page.drawRectangle({
    x: 36,
    y: 36,
    width: PAGE_WIDTH - 72,
    height: PAGE_HEIGHT - 72,
    borderColor: BLACK,
    borderWidth: 0.7
  });
  page.drawText("PHỤ LỤC BÁO CÁO AI HỖ TRỢ BÁC SĨ", {
    x: MARGIN_X,
    y: PAGE_HEIGHT - 48,
    size: 12,
    font: fonts.bold,
    color: BLACK
  });
  page.drawText(`Trang phụ lục ${pageNumber}`, {
    x: PAGE_WIDTH - 135,
    y: PAGE_HEIGHT - 48,
    size: 8,
    font: fonts.regular,
    color: BLACK
  });
  page.drawLine({
    start: { x: MARGIN_X, y: PAGE_HEIGHT - 58 },
    end: { x: PAGE_WIDTH - MARGIN_X, y: PAGE_HEIGHT - 58 },
    thickness: 0.6,
    color: BLACK
  });

  return page;
}

function drawTextBox({
  page,
  fonts,
  text,
  x,
  y,
  width,
  maxLines,
  size = 8.5,
  lineHeight = 11,
  bold = false
}: DrawTextBoxOptions) {
  const font = bold ? fonts.bold : fonts.regular;
  const lines = wrapText(valueOrUnknown(text), font, size, width);
  const visibleLines = lines.slice(0, maxLines);
  const overflowLines = lines.slice(maxLines);

  if (overflowLines.length && visibleLines.length) {
    const lastIndex = visibleLines.length - 1;
    visibleLines[lastIndex] = truncateToWidth(`${visibleLines[lastIndex]} (phụ lục)`, font, size, width);
  }

  visibleLines.forEach((line, index) => {
    page.drawText(line, {
      x,
      y: y - index * lineHeight,
      size,
      font,
      color: BLACK
    });
  });

  return overflowLines.join("\n");
}

function drawLine(page: PDFPage, fonts: PdfFonts, text: string | undefined, x: number, y: number, width: number, size = 9) {
  const line = truncateToWidth(text ?? "", fonts.regular, size, width);
  if (!line) {
    return;
  }
  page.drawText(line, {
    x,
    y,
    size,
    font: fonts.regular,
    color: BLACK
  });
}

function drawCheck(page: PDFPage, fonts: PdfFonts, x: number, y: number) {
  page.drawText("X", {
    x,
    y,
    size: 12,
    font: fonts.bold,
    color: BLACK
  });
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number) {
  const paragraphs = text
    .replace(/\r/g, "")
    .split("\n")
    .map((paragraph) => paragraph.trim());
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (!paragraph) {
      lines.push("");
      continue;
    }

    let current = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
        continue;
      }

      if (current) {
        lines.push(current);
        current = "";
      }

      if (font.widthOfTextAtSize(word, size) <= maxWidth) {
        current = word;
      } else {
        const chunks = splitLongWord(word, font, size, maxWidth);
        lines.push(...chunks.slice(0, -1));
        current = chunks[chunks.length - 1] ?? "";
      }
    }

    if (current) {
      lines.push(current);
    }
  }

  return lines;
}

function splitLongWord(word: string, font: PDFFont, size: number, maxWidth: number) {
  const chunks: string[] = [];
  let current = "";

  for (const char of word) {
    const candidate = `${current}${char}`;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) {
      chunks.push(current);
    }
    current = char;
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

function truncateToWidth(text: string, font: PDFFont, size: number, maxWidth: number) {
  const normalized = text.trim();
  if (font.widthOfTextAtSize(normalized, size) <= maxWidth) {
    return normalized;
  }

  let output = "";
  for (const char of normalized) {
    const candidate = `${output}${char}`;
    if (font.widthOfTextAtSize(`${candidate}...`, size) > maxWidth) {
      return `${output}...`;
    }
    output = candidate;
  }

  return output;
}

function collectOverflow(appendix: Array<{ title: string; text: string }>, title: string, overflow: string) {
  if (overflow.trim()) {
    appendix.push({ title, text: overflow });
  }
}

function buildChiefComplaint(report: MedicalReport) {
  return report.symptoms.length
    ? report.symptoms
        .slice(0, 3)
        .map((item) => [item.symptom, item.duration, item.severity].filter(Boolean).join(" - "))
        .join("; ")
    : report.summary;
}

function buildExamSummary(report: MedicalReport) {
  const relevant = [
    ...report.critical_flags.map((item) => `Cần khám/xác minh: ${item.flag}. ${item.recommended_follow_up_question}`),
    ...report.missing_information
      .filter((item) => /khám|huyết áp|mạch|nhiệt|vital|sinh tồn|thần kinh|thực thể/i.test(`${item.item} ${item.why_needed}`))
      .map((item) => `${item.item}: ${item.why_needed}`)
  ];

  return relevant.length ? relevant.join("\n") : "không đủ thông tin từ transcript về khám thực thể/dấu hiệu sinh tồn.";
}

function formatSymptoms(report: MedicalReport, detailed = false) {
  return report.symptoms.length
    ? report.symptoms
        .map((item) =>
          detailed
            ? `- ${item.symptom}: ${item.description}. Thời gian: ${item.duration}. Mức độ: ${item.severity}. Tần suất: ${item.frequency}. Quote: ${item.patient_quote}`
            : `- ${item.symptom}: ${item.description}`
        )
        .join("\n")
    : "không đủ thông tin";
}

function formatHabits(report: MedicalReport) {
  return report.habits_or_triggers.length
    ? report.habits_or_triggers
        .map((item) => `- ${item.habit_or_trigger}: ${item.possible_relation}. Evidence: ${item.evidence}`)
        .join("\n")
    : "không đủ thông tin";
}

function formatMedicalHistory(report: MedicalReport, detailed = false) {
  return report.medical_history.length
    ? report.medical_history
        .map((item) =>
          detailed
            ? `- ${item.condition}: ${item.details}. Nguồn: ${item.source}`
            : `- ${item.condition}: ${item.details}`
        )
        .join("\n")
    : "không đủ thông tin";
}

function formatCriticalFlags(report: MedicalReport, detailed = false) {
  return report.critical_flags.length
    ? report.critical_flags
        .map((item) =>
          detailed
            ? `- ${item.flag}: ${item.why_important}. Có thể bị bỏ sót: ${item.doctor_may_have_missed ? "có" : "không"}. Hỏi thêm: ${item.recommended_follow_up_question}`
            : `- ${item.flag}: ${item.why_important}`
        )
        .join("\n")
    : "không đủ thông tin";
}

function formatDiagnoses(report: MedicalReport, detailed = false) {
  return report.diagnosis_suggestions.length
    ? report.diagnosis_suggestions
        .map((item) =>
          detailed
            ? `- ${item.diagnosis} (${item.confidence}): ${item.reasoning}. Evidence: ${item.evidence.join("; ")}. Cần xác minh: ${item.doctor_verification_needed}. Phân biệt: ${item.differential_diagnoses.join("; ")}`
            : `- Gợi ý: ${item.diagnosis} (${item.confidence}); cần xác minh: ${item.doctor_verification_needed}`
        )
        .join("\n")
    : "không đủ thông tin";
}

function formatTreatmentPlans(report: MedicalReport, detailed = false) {
  return report.treatment_plan_suggestions.length
    ? report.treatment_plan_suggestions
        .map((item) =>
          detailed
            ? `- ${item.plan}: ${item.rationale}. Cần bác sĩ duyệt: ${item.requires_doctor_approval ? "có" : "không"}. Lưu ý: ${item.notes}`
            : `- ${item.plan}. ${item.notes}`
        )
        .join("\n")
    : "không đủ thông tin";
}

function formatMedicationConsiderations(report: MedicalReport, detailed = false) {
  return report.medication_considerations.length
    ? report.medication_considerations
        .map((item) =>
          detailed
            ? `- ${item.medication_class}: ${item.when_to_consider}. Evidence: ${item.evidence.join("; ")}. Kiểm tra trước kê: ${item.must_check_before_prescribing.join("; ")}. Safety: ${item.safety_notes}. Cần xác minh: ${item.doctor_verification_needed}. KHÔNG PHẢI ĐƠN THUỐC.`
            : `- Cân nhắc, không phải đơn thuốc: ${item.medication_class}. ${item.doctor_verification_needed}`
        )
        .join("\n")
    : "không đủ thông tin";
}

function formatRecommendedWorkup(report: MedicalReport, detailed = false) {
  return report.recommended_workup.length
    ? report.recommended_workup
        .map((item) =>
          detailed
            ? `- ${item.workup_item} (${item.urgency}): ${item.purpose}. Evidence: ${item.evidence.join("; ")}. Cần xác minh: ${item.doctor_verification_needed}`
            : `- ${item.workup_item} (${item.urgency}): ${item.purpose}`
        )
        .join("\n")
    : "không đủ thông tin";
}

function formatAfterCare(report: MedicalReport, detailed = false) {
  return report.after_care_instructions.length
    ? report.after_care_instructions
        .map((item) =>
          detailed ? `- ${item.instruction} (${item.category}): ${item.details}` : `- ${item.instruction}: ${item.details}`
        )
        .join("\n")
    : "không đủ thông tin";
}

function formatMissingInformation(report: MedicalReport, detailed = false) {
  return report.missing_information.length
    ? report.missing_information
        .map((item) => (detailed ? `- ${item.item}: ${item.why_needed}` : `- Cần hỏi thêm: ${item.item}`))
        .join("\n")
    : "không đủ thông tin";
}

function formatDate(value: string | undefined) {
  if (!value) {
    return "";
  }
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function formatVisitDate(value: string | undefined) {
  if (!value) {
    return "";
  }
  const [date, time] = value.split("T");
  return [formatDate(date), time].filter(Boolean).join(" ");
}

function formatGender(value: PatientInfo["gender"]) {
  if (value === "male") return "Nam";
  if (value === "female") return "Nữ";
  if (value === "other") return "Khác";
  return "không đủ thông tin";
}

function valueOrUnknown(value: string | undefined) {
  const normalized = value?.trim();
  return normalized || "không đủ thông tin";
}
