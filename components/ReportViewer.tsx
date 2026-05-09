import {
  Activity,
  AlertTriangle,
  ClipboardList,
  FileQuestion,
  FlaskConical,
  HeartPulse,
  History,
  ListChecks,
  ShieldCheck,
  Stethoscope,
  Tablets
} from "lucide-react";
import type { ReactNode } from "react";
import type { MedicalReport } from "@/lib/schemas";

export function ReportViewer({ report, showRaw }: { report?: MedicalReport; showRaw: boolean }) {
  if (!report) {
    return (
      <section className="rounded-lg border border-clinical-line bg-white p-5 shadow-soft">
        <h2 className="text-lg font-semibold text-clinical-ink">Structured medical analysis</h2>
        <div className="mt-4 flex min-h-64 flex-col items-center justify-center rounded-md border border-clinical-line bg-clinical-canvas text-center text-sm text-clinical-muted">
          <ClipboardList aria-hidden className="mb-3" size={26} />
          Báo cáo cấu trúc sẽ xuất hiện sau bước analysis.
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="rounded-lg border border-clinical-line bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-clinical-ink">Structured medical analysis</h2>
            <p className="mt-1 text-sm text-clinical-muted">For clinician review and verification.</p>
          </div>
          <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
            GPT review draft
          </span>
        </div>
        <div className="mt-4 rounded-md border border-blue-100 bg-blue-50 p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-blue-800">Summary</h3>
          <p className="mt-2 text-sm leading-6 text-clinical-ink">{report.summary}</p>
        </div>
      </div>

      <Section title="Triệu chứng" icon={<Activity aria-hidden size={19} />} count={report.symptoms.length}>
        {report.symptoms.map((item) => (
          <DataRow
            key={`${item.symptom}-${item.patient_quote}`}
            title={item.symptom}
            fields={[
              ["Mô tả", item.description],
              ["Thời gian", item.duration],
              ["Mức độ", item.severity],
              ["Tần suất", item.frequency],
              ["Quote bệnh nhân", item.patient_quote]
            ]}
          />
        ))}
      </Section>

      <Section
        title="Thói quen / yếu tố kích hoạt"
        icon={<HeartPulse aria-hidden size={19} />}
        count={report.habits_or_triggers.length}
      >
        {report.habits_or_triggers.map((item) => (
          <DataRow
            key={`${item.habit_or_trigger}-${item.evidence}`}
            title={item.habit_or_trigger}
            fields={[
              ["Evidence", item.evidence],
              ["Mối liên hệ có thể", item.possible_relation]
            ]}
          />
        ))}
      </Section>

      <Section title="Tiền sử bệnh án" icon={<History aria-hidden size={19} />} count={report.medical_history.length}>
        {report.medical_history.map((item) => (
          <DataRow
            key={`${item.condition}-${item.source}`}
            title={item.condition}
            fields={[
              ["Chi tiết", item.details],
              ["Nguồn", item.source]
            ]}
          />
        ))}
      </Section>

      <Section
        title="Critical flags"
        icon={<AlertTriangle aria-hidden size={19} />}
        count={report.critical_flags.length}
        critical
      >
        {report.critical_flags.map((item) => (
          <DataRow
            key={`${item.flag}-${item.recommended_follow_up_question}`}
            critical
            title={item.flag}
            fields={[
              ["Vì sao quan trọng", item.why_important],
              ["Có thể bị bỏ sót", item.doctor_may_have_missed ? "Có" : "Không"],
              ["Câu hỏi follow-up", item.recommended_follow_up_question]
            ]}
          />
        ))}
      </Section>

      <Section
        title="Chẩn đoán gợi ý để bác sĩ verify"
        icon={<Stethoscope aria-hidden size={19} />}
        count={report.diagnosis_suggestions.length}
      >
        {report.diagnosis_suggestions.map((item) => (
          <DataRow
            key={`${item.diagnosis}-${item.confidence}`}
            title={item.diagnosis}
            badge={item.confidence}
            fields={[
              ["Reasoning", item.reasoning],
              ["Evidence", item.evidence.join("; ") || "không đủ thông tin"],
              ["Chẩn đoán phân biệt", item.differential_diagnoses.join("; ") || "không đủ thông tin"],
              ["Bác sĩ cần xác minh", item.doctor_verification_needed]
            ]}
          />
        ))}
      </Section>

      <Section
        title="Phác đồ điều trị gợi ý"
        icon={<Tablets aria-hidden size={19} />}
        count={report.treatment_plan_suggestions.length}
        safety
      >
        {report.treatment_plan_suggestions.map((item) => (
          <DataRow
            key={`${item.plan}-${item.rationale}`}
            safety
            title={item.plan}
            fields={[
              ["Rationale", item.rationale],
              ["Cần bác sĩ duyệt", item.requires_doctor_approval ? "Có" : "Không"],
              ["Lưu ý an toàn", item.notes]
            ]}
          />
        ))}
      </Section>

      <Section
        title="Medication considerations"
        icon={<ShieldCheck aria-hidden size={19} />}
        count={report.medication_considerations.length}
        safety
      >
        {report.medication_considerations.map((item) => (
          <DataRow
            key={`${item.medication_class}-${item.when_to_consider}`}
            safety
            title={item.medication_class}
            badge={item.not_a_prescription ? "not a prescription" : undefined}
            fields={[
              ["Khi cân nhắc", item.when_to_consider],
              ["Evidence", formatList(item.evidence)],
              ["Cần kiểm tra trước khi kê", formatList(item.must_check_before_prescribing)],
              ["Lưu ý an toàn", item.safety_notes],
              ["Bác sĩ cần xác minh", item.doctor_verification_needed]
            ]}
          />
        ))}
      </Section>

      <Section
        title="Recommended workup"
        icon={<FlaskConical aria-hidden size={19} />}
        count={report.recommended_workup.length}
        safety
      >
        {report.recommended_workup.map((item) => (
          <DataRow
            key={`${item.workup_item}-${item.urgency}`}
            safety={item.urgency !== "routine"}
            title={item.workup_item}
            badge={item.urgency}
            fields={[
              ["Mục đích", item.purpose],
              ["Evidence", formatList(item.evidence)],
              ["Bác sĩ cần xác minh", item.doctor_verification_needed]
            ]}
          />
        ))}
      </Section>

      <Section
        title="After care / dặn dò sau khám"
        icon={<ListChecks aria-hidden size={19} />}
        count={report.after_care_instructions.length}
      >
        {report.after_care_instructions.map((item) => (
          <DataRow
            key={`${item.instruction}-${item.category}`}
            title={item.instruction}
            badge={item.category}
            fields={[["Chi tiết", item.details]]}
          />
        ))}
      </Section>

      <Section
        title="Missing information / câu hỏi nên hỏi thêm"
        icon={<FileQuestion aria-hidden size={19} />}
        count={report.missing_information.length}
      >
        {report.missing_information.map((item) => (
          <DataRow
            key={`${item.item}-${item.why_needed}`}
            title={item.item}
            fields={[["Vì sao cần", item.why_needed]]}
          />
        ))}
      </Section>

      <div className="rounded-lg border border-clinical-line bg-white p-4 text-sm font-medium text-clinical-muted shadow-soft">
        {report.safety_disclaimer}
      </div>

      {showRaw ? (
        <pre className="max-h-[560px] overflow-auto rounded-lg border border-clinical-line bg-slate-950 p-4 text-xs leading-5 text-slate-100 shadow-soft">
          {JSON.stringify(report, null, 2)}
        </pre>
      ) : null}
    </section>
  );
}

function Section({
  title,
  icon,
  count,
  critical = false,
  safety = false,
  children
}: {
  title: string;
  icon: ReactNode;
  count: number;
  critical?: boolean;
  safety?: boolean;
  children: ReactNode;
}) {
  const toneClasses = critical
    ? {
        frame: "border-red-200 ring-1 ring-red-100",
        icon: "bg-red-50 text-clinical-red"
      }
    : safety
      ? {
          frame: "border-amber-200 ring-1 ring-amber-100",
          icon: "bg-amber-50 text-amber-700"
        }
      : {
          frame: "border-clinical-line",
          icon: "bg-slate-100 text-clinical-ink"
        };

  return (
    <div className={["rounded-lg border bg-white p-5 shadow-soft", toneClasses.frame].join(" ")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={["flex h-9 w-9 items-center justify-center rounded-md", toneClasses.icon].join(" ")}>
            {icon}
          </span>
          <h3 className="text-base font-semibold text-clinical-ink">{title}</h3>
        </div>
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-clinical-muted">{count}</span>
      </div>
      <div className="mt-4 space-y-3">
        {count ? children : <p className="text-sm text-clinical-muted">Không đủ thông tin từ transcript.</p>}
      </div>
    </div>
  );
}

function DataRow({
  title,
  fields,
  badge,
  critical = false,
  safety = false
}: {
  title: string;
  fields: Array<[string, string]>;
  badge?: string;
  critical?: boolean;
  safety?: boolean;
}) {
  const rowTone = critical
    ? "border-red-200 bg-red-50"
    : safety
      ? "border-amber-200 bg-amber-50"
      : "border-clinical-line bg-clinical-canvas";

  return (
    <article className={["rounded-md border px-4 py-3", rowTone].join(" ")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="text-sm font-semibold leading-6 text-clinical-ink">{title}</h4>
        {badge ? <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-clinical-muted">{badge}</span> : null}
      </div>
      <dl className="mt-2 space-y-2">
        {fields.map(([label, value]) => (
          <div className="grid gap-1 sm:grid-cols-[180px_1fr]" key={`${label}-${value}`}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-clinical-muted">{label}</dt>
            <dd className="break-words text-sm leading-6 text-clinical-ink">{value || "không đủ thông tin"}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

function formatList(values: string[]) {
  return values.length ? values.join("; ") : "không đủ thông tin";
}
