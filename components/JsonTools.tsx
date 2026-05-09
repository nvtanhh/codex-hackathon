"use client";

import { Check, Clipboard, Download, FileJson, FileText } from "lucide-react";
import { useState } from "react";
import type { MedicalReport, PatientInfo, Transcript } from "@/lib/schemas";

type JsonToolsProps = {
  patient: PatientInfo;
  report?: MedicalReport;
  showRaw: boolean;
  transcript?: Transcript;
  onToggleRaw: () => void;
};

export function JsonTools({ patient, report, showRaw, transcript, onToggleRaw }: JsonToolsProps) {
  const [copied, setCopied] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const disabled = !report;
  const json = report ? JSON.stringify(report, null, 2) : "";

  async function copyReport() {
    if (!report) {
      return;
    }

    await navigator.clipboard.writeText(json);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function downloadReport() {
    if (!report) {
      return;
    }

    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `medical-report-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function downloadPdf() {
    if (!report) {
      return;
    }

    setPdfLoading(true);
    try {
      const response = await fetch("/api/export-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          patient,
          report,
          transcript
        })
      });

      if (!response.ok) {
        const payload = (await parseResponsePayload(response)) as { error?: { message?: string } };
        throw new Error(payload.error?.message ?? `PDF export failed. Server returned ${response.status}.`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `benh-an-ngoai-tru-${new Date().toISOString().slice(0, 10)}.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Không thể xuất PDF.");
    } finally {
      setPdfLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <button
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-clinical-line bg-white px-3 text-sm font-semibold text-clinical-ink transition hover:border-clinical-blue hover:text-clinical-blue disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
        onClick={onToggleRaw}
        type="button"
      >
        <FileJson aria-hidden size={17} />
        {showRaw ? "Hide raw JSON" : "Show raw JSON"}
      </button>
      <button
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-clinical-line bg-white px-3 text-sm font-semibold text-clinical-ink transition hover:border-clinical-blue hover:text-clinical-blue disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
        onClick={copyReport}
        type="button"
      >
        {copied ? <Check aria-hidden size={17} /> : <Clipboard aria-hidden size={17} />}
        {copied ? "Copied" : "Copy report"}
      </button>
      <button
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-clinical-ink px-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
        onClick={downloadReport}
        type="button"
      >
        <Download aria-hidden size={17} />
        Download JSON
      </button>
      <button
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-clinical-blue px-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled || pdfLoading}
        onClick={downloadPdf}
        type="button"
      >
        <FileText aria-hidden size={17} />
        {pdfLoading ? "Exporting PDF" : "Download PDF"}
      </button>
    </div>
  );
}

async function parseResponsePayload(response: Response) {
  try {
    return JSON.parse(await response.text()) as unknown;
  } catch {
    return {};
  }
}
