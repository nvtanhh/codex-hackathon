# Medical Audio Transcription App

Next.js app for uploading doctor-patient audio, transcribing the conversation, and generating a structured medical review report with GPT-5.5.

## Architecture

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS, lucide-react icons.
- **Transcription API:** `POST /api/transcribe` accepts `mp3`, `wav`, `m4a`, and `webm` audio files up to `25MB`.
- **Analysis API:** `POST /api/analyze` sends the transcript to GPT-5.5 through the OpenAI Responses API with Structured Outputs.
- **PDF Export API:** `POST /api/export-pdf` overlays the structured report and patient info onto `ngoai_tru.pdf`, with appendix pages for overflow.
- **Validation:** Zod schemas are shared across API responses and UI types.
- **Safety:** The prompt and UI use clinician-review wording. The app does not present suggestions as confirmed diagnoses or prescriptions.

`ngoai_tru.pdf` is kept as the future outpatient medical record export target. V1 exports JSON only.

## Requirements

- Node.js 20+
- npm
- OpenAI API key with access to the configured transcription and analysis models

## Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_ANALYSIS_MODEL=gpt-5.5
OPENAI_TRANSCRIBE_MODEL=gpt-4o-transcribe-diarize
OPENAI_TRANSCRIBE_FALLBACK_MODEL=gpt-4o-transcribe
OPENAI_TRANSCRIBE_LANGUAGE=vi
OPENAI_TRANSCRIBE_PRIMARY_TIMEOUT_MS=45000
OPENAI_TRANSCRIBE_FALLBACK_TIMEOUT_MS=240000
MAX_AUDIO_MB=25
```

Run locally:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Usage

1. Upload an audio file or click **Load sample transcript**.
2. Review the generated transcript and speaker labels.
3. Wait for GPT-5.5 analysis to complete.
4. Fill patient/admin fields for PDF export.
5. Review report cards for symptoms, triggers, medical history, critical flags, diagnosis suggestions, treatment suggestions, medication considerations, recommended workup, after-care, and missing information.
6. Use **Show raw JSON**, **Copy report**, **Download JSON**, or **Download PDF**.

## API Contracts

### `POST /api/transcribe`

Request: multipart `FormData` with field `audio`.

Success:

```json
{
  "transcript": {
    "text": "Doctor: ...",
    "segments": [
      {
        "speaker": "Doctor",
        "originalSpeaker": "A",
        "text": "...",
        "start": 0,
        "end": 3.2
      }
    ],
    "source": "diarized"
  },
  "warnings": [],
  "artifact": {
    "path": "test-output/transcriptions/2026-05-09T07-00-00-000Z-audio-1234abcd.json"
  }
}
```

Error:

```json
{
  "error": {
    "code": "unsupported_file_type",
    "message": "Định dạng file không hỗ trợ. Vui lòng dùng mp3, wav, m4a hoặc webm."
  }
}
```

### `POST /api/analyze`

Request:

```json
{
  "transcript": "Doctor: ...\nPatient: ...",
  "segments": []
}
```

Success: a validated structured report matching `MedicalReportSchema` in `lib/schemas.ts`, including non-prescriptive `medication_considerations` and `recommended_workup` sections.

### `POST /api/export-pdf`

Request:

```json
{
  "patient": {
    "fullName": "Nguyễn Văn A",
    "dateOfBirth": "1988-01-20",
    "age": "38",
    "gender": "male",
    "address": "Hà Nội",
    "phone": "090...",
    "department": "Khám bệnh",
    "doctorName": "BS. Trần",
    "visitDateTime": "2026-05-09T14:30",
    "insuranceType": "bhyt",
    "outpatientNumber": "NT-001",
    "recordNumber": "HS-001"
  },
  "report": {},
  "transcript": {}
}
```

Success: `application/pdf` generated from `ngoai_tru.pdf` plus appendix pages for full AI support details.

## Safety Notes

- The report is a draft for clinician review.
- Diagnosis and treatment items are suggestions only.
- Medication items are considerations only, not prescriptions.
- The model must not generate exact dose, route, or frequency; doctors must verify allergies, pregnancy, renal/hepatic function, current medications, vitals, exam findings, and local protocols before prescribing.
- Missing or unclear transcript evidence should be represented as `không đủ thông tin`.
- The app does not persist patient data in V1.
- Transcription test artifacts are saved locally under `test-output/transcriptions/` and are gitignored because they may contain protected medical conversation text.
- PDF export is generated on demand and is not persisted by the app.

## Test Artifacts

Every successful or failed OpenAI transcription run after audio validation writes a JSON artifact to `test-output/transcriptions/`.
Each artifact includes file metadata, route duration, warnings, normalized transcript, and per-OpenAI-attempt raw response/error data for primary diarization and fallback raw transcription.

## Verification

```bash
npm run lint
npm run build
```

Manual checks:

- Unsupported file formats show a clear error.
- Oversized files show a clear error.
- Sample transcript can run analysis without audio.
- Critical flags are highlighted.
- Copy and download JSON work.
- Missing API key returns a setup error.
- PDF export returns a valid PDF whose text includes patient info, AI summary, diagnosis suggestions, workup, medication considerations, and safety disclaimer.
