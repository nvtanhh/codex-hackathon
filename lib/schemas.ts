import { z } from "zod";
import { SAFETY_DISCLAIMER } from "@/lib/constants";

export const SpeakerRoleSchema = z.enum(["Doctor", "Patient", "Unknown"]);

export const TranscriptSegmentSchema = z.object({
  speaker: SpeakerRoleSchema,
  originalSpeaker: z.string().optional(),
  text: z.string(),
  start: z.number().optional(),
  end: z.number().optional()
});

export const TranscriptSourceSchema = z.enum(["diarized", "raw", "fallback_raw"]);

export const TranscriptSchema = z.object({
  text: z.string(),
  segments: z.array(TranscriptSegmentSchema),
  source: TranscriptSourceSchema
});

export const AnalyzeRequestSchema = z.object({
  transcript: z.string().trim().min(20, "Transcript quá ngắn để phân tích."),
  segments: z.array(TranscriptSegmentSchema).optional()
});

export const PatientInfoSchema = z.object({
  fullName: z.string().optional(),
  dateOfBirth: z.string().optional(),
  age: z.string().optional(),
  gender: z.enum(["male", "female", "other", "unknown"]).optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  department: z.string().optional(),
  doctorName: z.string().optional(),
  visitDateTime: z.string().optional(),
  insuranceType: z.enum(["bhyt", "fee", "exempt", "other", "unknown"]).optional(),
  outpatientNumber: z.string().optional(),
  recordNumber: z.string().optional()
});

export const SymptomSchema = z.object({
  symptom: z.string(),
  description: z.string(),
  duration: z.string(),
  severity: z.string(),
  frequency: z.string(),
  patient_quote: z.string()
});

export const HabitOrTriggerSchema = z.object({
  habit_or_trigger: z.string(),
  evidence: z.string(),
  possible_relation: z.string()
});

export const MedicalHistorySchema = z.object({
  condition: z.string(),
  details: z.string(),
  source: z.string()
});

export const CriticalFlagSchema = z.object({
  flag: z.string(),
  why_important: z.string(),
  doctor_may_have_missed: z.boolean(),
  recommended_follow_up_question: z.string()
});

export const DiagnosisSuggestionSchema = z.object({
  diagnosis: z.string(),
  confidence: z.enum(["low", "medium", "high"]),
  reasoning: z.string(),
  evidence: z.array(z.string()),
  differential_diagnoses: z.array(z.string()),
  doctor_verification_needed: z.string()
});

export const TreatmentPlanSuggestionSchema = z.object({
  plan: z.string(),
  rationale: z.string(),
  requires_doctor_approval: z.boolean(),
  notes: z.string()
});

export const MedicationConsiderationSchema = z.object({
  medication_class: z.string(),
  when_to_consider: z.string(),
  evidence: z.array(z.string()),
  must_check_before_prescribing: z.array(z.string()),
  safety_notes: z.string(),
  doctor_verification_needed: z.string(),
  not_a_prescription: z.literal(true)
});

export const RecommendedWorkupSchema = z.object({
  workup_item: z.string(),
  purpose: z.string(),
  urgency: z.enum(["routine", "urgent", "emergent", "not_enough_information"]),
  evidence: z.array(z.string()),
  doctor_verification_needed: z.string()
});

export const AfterCareInstructionSchema = z.object({
  instruction: z.string(),
  category: z.enum(["medication", "lifestyle", "follow_up", "warning_signs", "other"]),
  details: z.string()
});

export const MissingInformationSchema = z.object({
  item: z.string(),
  why_needed: z.string()
});

export const MedicalReportSchema = z.object({
  summary: z.string(),
  symptoms: z.array(SymptomSchema),
  habits_or_triggers: z.array(HabitOrTriggerSchema),
  medical_history: z.array(MedicalHistorySchema),
  critical_flags: z.array(CriticalFlagSchema),
  diagnosis_suggestions: z.array(DiagnosisSuggestionSchema),
  treatment_plan_suggestions: z.array(TreatmentPlanSuggestionSchema),
  medication_considerations: z.array(MedicationConsiderationSchema),
  recommended_workup: z.array(RecommendedWorkupSchema),
  after_care_instructions: z.array(AfterCareInstructionSchema),
  missing_information: z.array(MissingInformationSchema),
  safety_disclaimer: z.literal(SAFETY_DISCLAIMER)
});

export const ExportPdfRequestSchema = z.object({
  report: MedicalReportSchema,
  patient: PatientInfoSchema,
  transcript: TranscriptSchema.optional()
});

export type SpeakerRole = z.infer<typeof SpeakerRoleSchema>;
export type TranscriptSegment = z.infer<typeof TranscriptSegmentSchema>;
export type Transcript = z.infer<typeof TranscriptSchema>;
export type MedicalReport = z.infer<typeof MedicalReportSchema>;
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type PatientInfo = z.infer<typeof PatientInfoSchema>;
export type ExportPdfRequest = z.infer<typeof ExportPdfRequestSchema>;
