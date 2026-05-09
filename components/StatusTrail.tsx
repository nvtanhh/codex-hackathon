import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";

export type WorkflowStatus = "idle" | "uploading" | "transcribing" | "analyzing" | "completed" | "failed";

const steps: Array<{ key: WorkflowStatus; label: string }> = [
  { key: "uploading", label: "Upload" },
  { key: "transcribing", label: "Transcribing" },
  { key: "analyzing", label: "Analyzing" },
  { key: "completed", label: "Completed" }
];

const order: Record<WorkflowStatus, number> = {
  idle: 0,
  uploading: 1,
  transcribing: 2,
  analyzing: 3,
  completed: 4,
  failed: -1
};

export function StatusTrail({ status }: { status: WorkflowStatus }) {
  return (
    <div className="grid gap-2 sm:grid-cols-4">
      {steps.map((step) => {
        const isActive = status === step.key;
        const isDone = order[status] > order[step.key] || status === "completed";
        const isFailed = status === "failed" && !isDone;

        return (
          <div
            className={[
              "flex min-h-11 items-center gap-2 rounded-md border px-3 text-sm font-medium",
              isActive ? "border-clinical-blue bg-blue-50 text-clinical-blue" : "",
              isDone ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "",
              !isActive && !isDone && !isFailed ? "border-clinical-line bg-white text-clinical-muted" : "",
              isFailed ? "border-red-200 bg-red-50 text-clinical-red" : ""
            ].join(" ")}
            key={step.key}
          >
            {isDone ? <CheckCircle2 aria-hidden size={18} /> : null}
            {isActive ? <Loader2 aria-hidden className="animate-spin" size={18} /> : null}
            {!isDone && !isActive && !isFailed ? <Circle aria-hidden size={18} /> : null}
            {isFailed ? <XCircle aria-hidden size={18} /> : null}
            <span>{step.label}</span>
          </div>
        );
      })}
    </div>
  );
}
