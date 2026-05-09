"use client";

import { CalendarClock, IdCard } from "lucide-react";
import type { ReactNode } from "react";
import type { PatientInfo } from "@/lib/schemas";

type PatientInfoFormProps = {
  value: PatientInfo;
  onChange: (nextValue: PatientInfo) => void;
};

const inputClass =
  "min-h-10 rounded-md border border-clinical-line bg-white px-3 text-sm text-clinical-ink outline-none transition focus:border-clinical-blue focus:ring-2 focus:ring-blue-100";

export function PatientInfoForm({ value, onChange }: PatientInfoFormProps) {
  function update<Key extends keyof PatientInfo>(key: Key, nextValue: PatientInfo[Key]) {
    onChange({
      ...value,
      [key]: nextValue
    });
  }

  return (
    <section className="rounded-lg border border-clinical-line bg-white p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-clinical-blue">
          <IdCard aria-hidden size={20} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-clinical-ink">Patient information for PDF</h2>
          <p className="mt-1 text-sm leading-6 text-clinical-muted">
            Core administrative fields are used only for the outpatient PDF export.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Họ và tên">
          <input
            className={inputClass}
            onChange={(event) => update("fullName", event.target.value)}
            placeholder="Nguyễn Văn A"
            value={value.fullName ?? ""}
          />
        </Field>
        <Field label="Khoa">
          <input
            className={inputClass}
            onChange={(event) => update("department", event.target.value)}
            placeholder="Khám bệnh"
            value={value.department ?? ""}
          />
        </Field>
        <Field label="Ngày sinh">
          <input
            className={inputClass}
            onChange={(event) => update("dateOfBirth", event.target.value)}
            type="date"
            value={value.dateOfBirth ?? ""}
          />
        </Field>
        <Field label="Tuổi">
          <input
            className={inputClass}
            inputMode="numeric"
            onChange={(event) => update("age", event.target.value)}
            placeholder="35"
            value={value.age ?? ""}
          />
        </Field>
        <Field label="Giới">
          <select
            className={inputClass}
            onChange={(event) => update("gender", event.target.value as PatientInfo["gender"])}
            value={value.gender ?? "unknown"}
          >
            <option value="unknown">Không rõ</option>
            <option value="male">Nam</option>
            <option value="female">Nữ</option>
            <option value="other">Khác</option>
          </select>
        </Field>
        <Field label="Số điện thoại">
          <input
            className={inputClass}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="090..."
            value={value.phone ?? ""}
          />
        </Field>
        <Field label="Địa chỉ">
          <input
            className={inputClass}
            onChange={(event) => update("address", event.target.value)}
            placeholder="Số nhà, phường/xã, tỉnh/thành"
            value={value.address ?? ""}
          />
        </Field>
        <Field label="Bác sĩ">
          <input
            className={inputClass}
            onChange={(event) => update("doctorName", event.target.value)}
            placeholder="BS. ..."
            value={value.doctorName ?? ""}
          />
        </Field>
        <Field label="Ngày giờ khám">
          <div className="relative flex">
            <CalendarClock aria-hidden className="pointer-events-none absolute left-3 top-2.5 text-clinical-muted" size={17} />
            <input
              className={`${inputClass} w-full pl-9`}
              onChange={(event) => update("visitDateTime", event.target.value)}
              type="datetime-local"
              value={value.visitDateTime ?? ""}
            />
          </div>
        </Field>
        <Field label="Đối tượng">
          <select
            className={inputClass}
            onChange={(event) => update("insuranceType", event.target.value as PatientInfo["insuranceType"])}
            value={value.insuranceType ?? "unknown"}
          >
            <option value="unknown">Không rõ</option>
            <option value="bhyt">BHYT</option>
            <option value="fee">Thu phí</option>
            <option value="exempt">Miễn</option>
            <option value="other">Khác</option>
          </select>
        </Field>
        <Field label="Số ngoại trú">
          <input
            className={inputClass}
            onChange={(event) => update("outpatientNumber", event.target.value)}
            value={value.outpatientNumber ?? ""}
          />
        </Field>
        <Field label="Số lưu trữ">
          <input
            className={inputClass}
            onChange={(event) => update("recordNumber", event.target.value)}
            value={value.recordNumber ?? ""}
          />
        </Field>
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-sm font-medium text-clinical-ink">
      <span>{label}</span>
      {children}
    </label>
  );
}
