import { BadgeCheck, MessageSquareText } from "lucide-react";
import type { Transcript, TranscriptSegment } from "@/lib/schemas";

export function TranscriptViewer({ transcript }: { transcript?: Transcript }) {
  return (
    <section className="rounded-lg border border-clinical-line bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-clinical-ink">Transcript</h2>
          <p className="mt-1 text-sm text-clinical-muted">Speaker labels are inferred when possible.</p>
        </div>
        {transcript ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
            <BadgeCheck aria-hidden size={15} />
            {transcript.source}
          </span>
        ) : null}
      </div>

      <div className="mt-4 max-h-[520px] overflow-auto rounded-md border border-clinical-line bg-clinical-canvas p-4">
        {!transcript ? (
          <div className="flex min-h-40 flex-col items-center justify-center text-center text-sm text-clinical-muted">
            <MessageSquareText aria-hidden className="mb-3" size={24} />
            Transcript sẽ hiển thị tại đây sau khi audio được xử lý.
          </div>
        ) : transcript.segments.length ? (
          <div className="space-y-3">
            {transcript.segments.map((segment, index) => (
              <TranscriptSegmentRow key={`${segment.start ?? index}-${segment.text}`} segment={segment} />
            ))}
          </div>
        ) : (
          <pre className="whitespace-pre-wrap break-words text-sm leading-6 text-clinical-ink">{transcript.text}</pre>
        )}
      </div>
    </section>
  );
}

function TranscriptSegmentRow({ segment }: { segment: TranscriptSegment }) {
  const badgeClass =
    segment.speaker === "Doctor"
      ? "bg-blue-50 text-blue-700"
      : segment.speaker === "Patient"
        ? "bg-emerald-50 text-emerald-700"
        : "bg-slate-100 text-slate-600";

  return (
    <article className="rounded-md bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-md px-2 py-1 text-xs font-semibold ${badgeClass}`}>{segment.speaker}</span>
        {segment.originalSpeaker ? (
          <span className="text-xs text-clinical-muted">Source: {segment.originalSpeaker}</span>
        ) : null}
        {typeof segment.start === "number" && typeof segment.end === "number" ? (
          <span className="text-xs text-clinical-muted">
            {segment.start.toFixed(1)}s - {segment.end.toFixed(1)}s
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-sm leading-6 text-clinical-ink">{segment.text}</p>
    </article>
  );
}
