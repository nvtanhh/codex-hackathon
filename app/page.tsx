"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ShieldCheck, Sparkles } from "lucide-react";
import { JsonTools } from "@/components/JsonTools";
import { PatientInfoForm } from "@/components/PatientInfoForm";
import { ReportViewer } from "@/components/ReportViewer";
import { StatusTrail, type WorkflowStatus } from "@/components/StatusTrail";
import { TranscriptViewer } from "@/components/TranscriptViewer";
import { UploadPanel } from "@/components/UploadPanel";
import { sampleTranscript } from "@/data/sample-transcript";
import { DEFAULT_MAX_AUDIO_MB, SUPPORTED_AUDIO_EXTENSIONS, SUPPORTED_AUDIO_MIME_TYPES } from "@/lib/constants";
import type { MedicalReport, PatientInfo, Transcript } from "@/lib/schemas";

type TranscribeResponse = {
  transcript: Transcript;
  warnings?: string[];
  artifact?: {
    path: string;
  };
};

type ApiErrorResponse = {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

export default function Home() {
  const [status, setStatus] = useState<WorkflowStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string>();
  const [transcript, setTranscript] = useState<Transcript>();
  const [report, setReport] = useState<MedicalReport>();
  const [patient, setPatient] = useState<PatientInfo>(() => getDefaultPatientInfo());
  const [error, setError] = useState<string>();
  const [warnings, setWarnings] = useState<string[]>([]);
  const [showRaw, setShowRaw] = useState(false);

  const hasResult = Boolean(transcript || report);

  async function handleFileSelected(file: File) {
    resetRun();
    setFileName(file.name);

    const clientError = validateClientFile(file);
    if (clientError) {
      setStatus("failed");
      setError(clientError);
      return;
    }

    try {
      setStatus("uploading");
      const transcribeResponse = await uploadAudio(file, (nextProgress) => {
        setProgress(nextProgress);
        if (nextProgress >= 100) {
          setStatus("transcribing");
        }
      });

      setTranscript(transcribeResponse.transcript);
      setWarnings(transcribeResponse.warnings ?? []);
      await runAnalysis(transcribeResponse.transcript);
    } catch (runError) {
      setStatus("failed");
      setError(runError instanceof Error ? runError.message : "Không thể xử lý audio.");
    }
  }

  async function handleUseSample() {
    resetRun();
    setFileName("sample-transcript.ts");
    setTranscript(sampleTranscript);

    try {
      await runAnalysis(sampleTranscript);
    } catch (runError) {
      setStatus("failed");
      setError(runError instanceof Error ? runError.message : "Không thể phân tích sample transcript.");
    }
  }

  async function runAnalysis(nextTranscript: Transcript) {
    setStatus("analyzing");
    setProgress(100);

    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        transcript: nextTranscript.text,
        segments: nextTranscript.segments
      })
    });

    const payload = (await parseResponsePayload(response)) as MedicalReport | ApiErrorResponse;

    if (!response.ok) {
      throw new Error(getApiErrorMessage(payload, `LLM analysis failed. Server returned ${response.status}.`));
    }

    setReport(payload as MedicalReport);
    setStatus("completed");
  }

  function resetRun() {
    setStatus("idle");
    setProgress(0);
    setTranscript(undefined);
    setReport(undefined);
    setError(undefined);
    setWarnings([]);
    setShowRaw(false);
  }

  const summaryStats = useMemo(
    () => [
      { label: "Transcript", value: transcript ? "Ready" : "Pending" },
      { label: "Analysis", value: report ? "Ready" : "Pending" },
      { label: "Critical flags", value: String(report?.critical_flags.length ?? 0) }
    ],
    [report, transcript]
  );

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 rounded-lg border border-clinical-line bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
              <ShieldCheck aria-hidden size={15} />
              Clinician review assistant
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-normal text-clinical-ink sm:text-3xl">
              Medical audio transcription and structured report
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-clinical-muted">
              Upload audio cuộc hội thoại bác sĩ - bệnh nhân, review transcript, rồi tạo báo cáo y khoa có cấu trúc
              để bác sĩ xác minh trước khi dùng trong hồ sơ.
            </p>
          </div>
          <div className="grid min-w-0 gap-2 sm:grid-cols-3 lg:min-w-[420px]">
            {summaryStats.map((stat) => (
              <div className="rounded-md border border-clinical-line bg-clinical-canvas p-3" key={stat.label}>
                <p className="text-xs font-semibold uppercase tracking-wide text-clinical-muted">{stat.label}</p>
                <p className="mt-1 text-base font-semibold text-clinical-ink">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5">
          <StatusTrail status={status} />
        </div>
      </header>

      <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        <div className="flex gap-2">
          <AlertTriangle aria-hidden className="mt-0.5 shrink-0" size={18} />
          <p>
            Output chỉ là bản nháp hỗ trợ bác sĩ tham khảo. Mọi chẩn đoán, xét nghiệm và điều trị cần bác sĩ xác minh
            dựa trên đánh giá lâm sàng.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="space-y-6">
          <UploadPanel
            error={error}
            fileName={fileName}
            onFileSelected={handleFileSelected}
            onUseSample={handleUseSample}
            progress={progress}
            status={status}
            warnings={warnings}
          />
          <PatientInfoForm value={patient} onChange={setPatient} />
          <TranscriptViewer transcript={transcript} />
        </div>

        <div className="space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-lg border border-clinical-line bg-white p-4 shadow-soft sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Sparkles aria-hidden className="text-clinical-blue" size={19} />
              <div>
                <h2 className="text-base font-semibold text-clinical-ink">Report actions</h2>
                <p className="text-sm text-clinical-muted">
                  {hasResult ? "Review, copy, or download the generated outputs." : "Actions enable after analysis."}
                </p>
              </div>
            </div>
            <JsonTools
              patient={patient}
              report={report}
              showRaw={showRaw}
              transcript={transcript}
              onToggleRaw={() => setShowRaw((current) => !current)}
            />
          </div>
          <ReportViewer report={report} showRaw={showRaw} />
        </div>
      </div>
    </main>
  );
}

function uploadAudio(file: File, onProgress: (progress: number) => void) {
  return new Promise<TranscribeResponse>((resolve, reject) => {
    const formData = new FormData();
    formData.append("audio", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/transcribe");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.min(100, (event.loaded / event.total) * 100));
      }
    };

    xhr.upload.onload = () => onProgress(100);

    xhr.onload = () => {
      const payload = parseJson(xhr.responseText);
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(payload as TranscribeResponse);
        return;
      }

      reject(new Error(getApiErrorMessage(payload, "Transcription failed.")));
    };

    xhr.onerror = () => reject(new Error("Không thể kết nối server transcription."));
    xhr.send(formData);
  });
}

function validateClientFile(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const isSupportedExtension = SUPPORTED_AUDIO_EXTENSIONS.includes(
    extension as (typeof SUPPORTED_AUDIO_EXTENSIONS)[number]
  );
  const isSupportedMime = file.type ? SUPPORTED_AUDIO_MIME_TYPES.has(file.type) : false;

  if (!isSupportedExtension && !isSupportedMime) {
    return "Định dạng file không hỗ trợ. Vui lòng dùng mp3, wav, m4a hoặc webm.";
  }

  const maxBytes = DEFAULT_MAX_AUDIO_MB * 1024 * 1024;
  if (file.size > maxBytes) {
    return `File quá lớn. Dung lượng tối đa là ${DEFAULT_MAX_AUDIO_MB}MB.`;
  }

  return "";
}

function parseJson(text: string) {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return {};
  }
}

async function parseResponsePayload(response: Response) {
  return parseJson(await response.text());
}

function getApiErrorMessage(payload: unknown, fallback: string) {
  const parsed = payload as ApiErrorResponse;
  return parsed.error?.message ?? fallback;
}

function getDefaultPatientInfo(): PatientInfo {
  const now = new Date();
  const timezoneOffsetMs = now.getTimezoneOffset() * 60_000;
  const localIsoMinute = new Date(now.getTime() - timezoneOffsetMs).toISOString().slice(0, 16);

  return {
    gender: "unknown",
    insuranceType: "unknown",
    visitDateTime: localIsoMinute
  };
}
