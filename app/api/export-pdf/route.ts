import { NextResponse } from "next/server";
import { apiError, AppError } from "@/lib/errors";
import { generateOutpatientPdf } from "@/lib/pdf-export";
import { ExportPdfRequestSchema } from "@/lib/schemas";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const validation = ExportPdfRequestSchema.safeParse(payload);

    if (!validation.success) {
      throw new AppError("bad_request", "PDF export payload không hợp lệ.", 400, validation.error.flatten());
    }

    const pdfBytes = await generateOutpatientPdf(validation.data);
    const patientName = validation.data.patient.fullName?.trim() || "benh-an-ngoai-tru";

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${toAsciiFilename(patientName)}.pdf"`,
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    return apiError(error);
  }
}

function toAsciiFilename(value: string) {
  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || "benh-an-ngoai-tru";
}
