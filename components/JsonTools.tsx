"use client";

import { Check, Clipboard, Download, FileJson } from "lucide-react";
import { useState } from "react";
import type { MedicalReport } from "@/lib/schemas";

type JsonToolsProps = {
  report?: MedicalReport;
  showRaw: boolean;
  onToggleRaw: () => void;
};

export function JsonTools({ report, showRaw, onToggleRaw }: JsonToolsProps) {
  const [copied, setCopied] = useState(false);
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

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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
    </div>
  );
}
