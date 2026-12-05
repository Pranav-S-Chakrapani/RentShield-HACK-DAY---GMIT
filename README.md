# RentShield

A rental agreement and tenancy risk reader for Indian tenants, built for **HACK DAY – GMIT (Track 1: AI for Bharat and Everyday Life)**.

`Python 3.11+` · `FastAPI` · `React 18` · `Gemini API`

---

## The Problem

Indian tenants routinely sign residential rental agreements containing unfair or one-sided clauses they do not fully understand, with no practical way to check terms against actual state tenancy law. When a landlord later disputes a security deposit, tenants also lack verifiable, timestamped evidence of the property's condition on move-in day.

---

## What RentShield Does

- **Paste-or-PDF Audit**: Paste residential rental agreement text OR upload a `.pdf` rental agreement (extracted server-side via `pypdf`) to get a structured risk audit.
- **Multi-Jurisdiction Grounding (Karnataka & Maharashtra)**: The law-grounding architecture is designed to extend to any Indian state by adding one new grounding file—Maharashtra (`Maharashtra Rent Control Act, 1999`, `backend/data/maharashtra_tenancy_law.txt`) is included alongside Karnataka (`Karnataka Rent Act, 1999`) as proof of this.
- **Weighted Risk Scoring**: Computes a deterministic 0–100 `risk_score` (`high = +20`, `medium = +10`, `low = +5`, capped at `100`) mapped to `Low`, `Moderate`, `High`, or `Critical`.
- **Clause-by-Clause Flagging**: Lists each risky clause with severity (`low` / `medium` / `high`), plain-English issue, and statutory `law_reference`.
- **Fair Redline Suggestions**: Adapts curated templates from `backend/data/fair_clause_templates.json` into copyable replacement clauses.
- **Bilingual Summary & Action Items**: Generates an English and Kannada (`ಕನ್ನಡ`) summary plus top 3 action items, switchable client-side with zero re-fetch.
- **Negotiation Message**: Drafts a polite, firm 100–150 word WhatsApp/email message to the landlord proposing the redlines.
- **The Differentiator — Linked Risk-Aware Move-In Certificate**: Tenants upload up to 10 move-in photos; the backend hashes each photo's raw bytes with SHA-256 + UTC ISO 8601 timestamp, combines all digests into a master batch SHA-256 hash, and returns a downloadable **Move-In Condition Certificate** PDF (`reportlab`) with a **VALIDATION SUMMARY** box, an optional **LINKED TENANCY RISK SUMMARY** (color-coded risk score + flagged clauses from the prior audit), and embedded photo thumbnails + hashes. Changing even a single byte of any photo invalidates the master hash.

---

## Why This Is Legally Grounded, Not Generic

> **Karnataka has NOT adopted the Model Tenancy Act, 2021.** There is **no statutory cap** on residential security deposits in Karnataka—high deposits (e.g., 6–10 months' rent in Bengaluru) are market convention, not a legal violation.
>
> During development, we explicitly corrected our grounding and prompt logic so deposit size is **not** flagged as "illegal" or "exceeding a cap." Instead, RentShield flags the **absence of a written deposit-return timeline and itemized deduction process**, alongside one-sided eviction/exit clauses, benchmarked against **Karnataka Rent Act, 1999 (Sections 7, 8, 9, 11, 12, 15, 16, 17, 25, 26, 27, 28, 46)** and **Transfer of Property Act, 1882 (Section 106)**.

---

## How It Works

```text
[React 18 + Vite UI]
   ├── POST /api/audit ──────────────────► [FastAPI (stateless)]
   │                                            └─ 1 consolidated Gemini call
   │                                               (google-genai, gemini-flash-latest, 60s timeout)
   │                                               ├─ extract_terms
   │                                               ├─ flagged_clauses + law_reference
   │                                               ├─ redlines (from fair_clause_templates.json)
   │                                               ├─ summary_en / summary_kn + action_items
   │                                               └─ negotiation_script
   │
   └── POST /api/move-in-certificate ────► [FastAPI + Pillow + ReportLab]
                                                ├─ SHA-256 per photo + UTC timestamp
                                                ├─ Master batch SHA-256 hash
                                                └─ Move-In Condition Certificate PDF
```

**Why one consolidated Gemini call?** On-site latency testing showed each additional Gemini round trip incurs ~15s+ of fixed network/model overhead regardless of prompt size (a 5-stage pipeline took `108.53s`). Consolidating into one structured JSON call (`gemini-flash-latest` via `google-genai`) cuts end-to-end audit time to ~20–50s.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Backend | Python 3.11+, FastAPI, Uvicorn, Pydantic v2 |
| LLM | Google Gemini API (`google-genai` SDK, `gemini-flash-latest`) |
| PDF & Imaging | ReportLab, Pillow (in-memory, stateless) |
| Frontend | React 18, Vite, TailwindCSS v4 |

---

## Setup Instructions

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm
- A Gemini API key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

### 1. Backend (`http://localhost:8000`)
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_actual_key
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

CORS is pre-configured in `backend/app/main.py` for `http://localhost:5173` (exposing `X-Master-Hash` for the certificate download).

---

## Try It — Demo Walkthrough

Three ready-made sample agreements are included in `backend/data/`:
- `sample_predatory.txt`: 10-month deposit with no return timeline, one-sided 11-month lock-in with forfeiture, unequal notice, and all structural maintenance on the tenant (**High** risk).
- `sample_fair.txt`: 2-month deposit with 30-day itemized refund, mutual 6-month lock-in, equal 2-month notice, and fair maintenance split (**Low** risk).
- `sample_borderline.txt`: Reasonable deposit, lock-in, and maintenance, but includes one uncapped, immediate-effect rent escalation clause at the landlord's sole discretion.

**Try the Move-In Certificate**:
1. Enter a tenant name and property address, upload 2–3 photos, and click **Generate Certificate**.
2. Note the displayed **Master Batch SHA-256 Hash** and downloaded `move_in_certificate.pdf`.
3. Alter one photo by a single pixel/byte and re-upload—the master hash changes completely, demonstrating tamper-evidence.

---

## Page Map

- `/` — Landing page with hero, pitch, and CTA to `/audit` or `/protect`.
- `/audit` — Agreement **Paste Text / Upload PDF** audit flow.
- `/dashboard` — Interactive risk dashboard (270° SVG risk gauge, Recharts category fairness radar, horizontal severity bar chart with table toggle, redlines, negotiation message, and English / ಕನ್ನಡ toggle).
- `/protect` — Dedicated **Evidence Vault** for generating the SHA-256 Move-In Condition Certificate PDF (with optional linked audit risk summary).
- `/methodology` — Karnataka Rent Act, 1999 legal grounding and deterministic scoring formula breakdown.

## API Reference

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check (`{"status": "ok"}`) |
| `POST` | `/api/audit` | Audits `agreement_text` and returns `AuditResponse` JSON |
| `POST` | `/api/move-in-certificate` | Accepts `photos` (up to 10), `property_address`, `tenant_name`; returns PDF + `X-Master-Hash` header |

---

## Known Limitations & Honest Scope

- **Stateless by design**: No database, user accounts, or server-side photo storage (hackathon scope).
- **Single-state grounding**: Legal references are scoped to Karnataka (`Karnataka Rent Act, 1999` and `Transfer of Property Act, 1882`).
- **Gemini API latency**: Typically 20–50s per audit due to single-call comprehensive JSON generation and upstream model latency.

---

## Team / Attribution

- `[FILL IN: team member names]`
