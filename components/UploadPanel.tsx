"use client";

import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { FileAudio, FlaskConical, UploadCloud } from "lucide-react";
import type { WorkflowStatus } from "@/components/StatusTrail";

type UploadPanelProps = {
  status: WorkflowStatus;
  progress: number;
  fileName?: string;
  error?: string;
  warnings: string[];
  onFileSelected: (file: File) => void;
  onUseSample: () => void;
};

export function UploadPanel({
  status,
  progress,
  fileName,
  error,
  warnings,
  onFileSelected,
  onUseSample
}: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const isBusy = status === "uploading" || status === "transcribing" || status === "analyzing";

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  }

  return (
    <section className="rounded-lg border border-clinical-line bg-white p-5 shadow-soft">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-clinical-ink">Upload audio</h2>
          <p className="mt-1 text-sm text-clinical-muted">Hỗ trợ mp3, wav, m4a, webm. Tối đa 25MB.</p>
        </div>
        <button
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-clinical-line px-3 text-sm font-semibold text-clinical-ink transition hover:border-clinical-blue hover:text-clinical-blue disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isBusy}
          onClick={onUseSample}
          type="button"
        >
          <FlaskConical aria-hidden size={17} />
          Load sample transcript
        </button>
      </div>

      <div
        className={[
          "mt-5 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-5 py-8 text-center transition",
          isDragging ? "border-clinical-blue bg-blue-50" : "border-clinical-line bg-clinical-canvas",
          isBusy ? "cursor-not-allowed opacity-75" : "hover:border-clinical-teal hover:bg-emerald-50"
        ].join(" ")}
        onClick={() => {
          if (!isBusy) {
            inputRef.current?.click();
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDragOver={(event) => {
          event.preventDefault();
          if (!isBusy) {
            setIsDragging(true);
          }
        }}
        onDrop={(event) => {
          if (!isBusy) {
            handleDrop(event);
          }
        }}
        role="button"
        tabIndex={0}
      >
        <input
          ref={inputRef}
          accept=".mp3,.wav,.m4a,.webm,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/webm,video/webm"
          className="hidden"
          disabled={isBusy}
          onChange={handleInputChange}
          type="file"
        />
        <div className="flex h-12 w-12 items-center justify-center rounded-md bg-white text-clinical-teal shadow-sm">
          <UploadCloud aria-hidden size={24} />
        </div>
        <p className="mt-4 text-base font-semibold text-clinical-ink">Kéo thả audio hoặc click để chọn file</p>
        <p className="mt-2 max-w-xl text-sm leading-6 text-clinical-muted">
          File sẽ được gửi lên API transcription, sau đó transcript được phân tích thành báo cáo cấu trúc cho bác sĩ
          review.
        </p>
      </div>

      {fileName ? (
        <div className="mt-4 flex items-center gap-2 rounded-md border border-clinical-line bg-white px-3 py-2 text-sm text-clinical-ink">
          <FileAudio aria-hidden size={18} />
          <span className="truncate">{fileName}</span>
        </div>
      ) : null}

      {status === "uploading" || status === "transcribing" ? (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-clinical-muted">
            <span>{status === "uploading" ? "Uploading" : "Transcribing"}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-200">
            <div className="h-2 rounded-full bg-clinical-teal transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : null}

      {warnings.length ? (
        <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {warnings.map((warning) => (
            <p key={warning}>{warning}</p>
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-clinical-red">
          {error}
        </div>
      ) : null}
    </section>
  );
}
