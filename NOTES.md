# RentShield — Assumptions & Implementation Notes

1. **Missing Data Files (`karnataka_tenancy_law.txt` & `fair_clause_templates.json`)**: Neither file was present in the workspace at build time, so initial seed versions were created in `backend/data/`. They can be replaced with your exact files without any code changes.
2. **Risk Label Thresholds** (`backend/app/audit_engine.py`): Mapped deterministic weighted `risk_score` (high = +20, medium = +10, low = +5, capped at 100) to `risk_label` as: `0-20` -> `Low`, `21-45` -> `Moderate`, `46-70` -> `High`, `71-100` -> `Critical`.
3. **Backend API URL** (`frontend/src/App.jsx`): Configured `http://localhost:8000/api/audit` as the local development endpoint.
4. **Python Version**: Developed and verified on Python 3.13.3 (compatible with Python 3.11+ requirement).
5. **Timeout & Grounding Trim (`gemini_client.py`, `karnataka_tenancy_law.txt`)**:
   - Raised `TIMEOUT_MS` from `30_000` to `60_000` (60s in milliseconds, passed via `types.HttpOptions(timeout=TIMEOUT_MS)` on `genai.Client`) and added wall-clock duration logging per attempt.
   - Trimmed `karnataka_tenancy_law.txt` to only the 5 core benchmarked sections: (1) Security Deposit Cap, (2) Security Deposit Refund Timeline, (3) Notice Period & Exit/Termination Rights, (4) Lock-in Period & Penalty Rules, and (5) Maintenance Split. Dropped Normal Wear & Tear/Painting, Rent Escalation, and Landlord Right of Entry to reduce input token overhead and keep single-call latency within 60s.
6. **Rollback of Off-Spec Manifest Feature**:
   - An off-spec `AndroidManifest.xml` / dangerous-permissions parsing feature was briefly added and then completely rolled back (`POST /api/parse-manifest`, `ManifestParseResponse`, `ParsedPermission`, `dangerous_permissions.json`, `sample_manifest.xml`, `python-multipart`, and the manifest UI in `UploadPanel.jsx` / `App.jsx`), as it does not belong in RentShield.
7. **Move-In Condition Certificate (`POST /api/move-in-certificate`)**:
   - Exposed `X-Master-Hash` in FastAPI CORS `expose_headers` so the frontend can display the master SHA-256 hash alongside the downloaded PDF.
   - Used `datetime.now(timezone.utc).isoformat()` for UTC timestamps and in-memory `BytesIO` buffers for Pillow thumbnails (max 400px wide) and ReportLab PDF generation (no disk persistence).
8. **Staged Audit Pipeline (`audit_engine.py`)**:
   - Split the audit into 5 stages: `extract_terms` -> `benchmark_against_law` -> concurrent `generate_redlines`, `generate_bilingual_summary` (English + Kannada), and `generate_negotiation_script` via `asyncio.gather`.
   - Each of stages 3–5 is wrapped in `try/except`; failures populate `partial_failure` without failing the core audit response.
   - Observed ~33s per `gemini-flash-latest` call in this environment (`108.53s` total for 3 sequential hops), which is above the 15s demo target due to upstream model latency.
9. **Karnataka Tenancy Law Grounding Correction (`karnataka_tenancy_law.txt`, `audit_engine.py`)**:
   - Replaced `karnataka_tenancy_law.txt` with the legally checked Karnataka Rent Act, 1999 + Transfer of Property Act, 1882 Section 106 reference.
   - Corrected a prior misstatement: Karnataka has NOT adopted the Model Tenancy Act, 2021 and has NO statutory cap on residential security deposits. Updated `audit_engine.py` instructions so deposit size is not flagged as "illegal" or "exceeding a cap"; instead, the absence of a written return timeline and itemized deduction process is flagged as the actual fairness/documentation risk.
10. **Sample Agreements & Fair Clause Templates (`backend/data/`)**:
    - Added `sample_predatory.txt`, `sample_fair.txt`, and `sample_borderline.txt`, and replaced `fair_clause_templates.json` with the curated 6-template dictionary.
11. **PDF Audit Upload & Linked Risk-Aware Certificate**:
    - Added `pypdf` to `requirements.txt` and updated `POST /api/audit` to accept either `multipart/form-data` (`agreement_file`) or JSON (`agreement_text`), returning a `400` if PDF text extraction fails or is empty.
    - Updated `POST /api/move-in-certificate` and `certificate_generator.py` to add a `VALIDATION SUMMARY` box and an optional `audit_summary` JSON field rendering a color-coded `LINKED TENANCY RISK SUMMARY` section.
    - Updated `UploadPanel.jsx`, `MoveInCertificate.jsx`, and `App.jsx` with a Paste Text / Upload PDF toggle, live validation checklist gating the Generate button, and an opt-in checkbox (checked by default) to link the audit summary.
12. **Tier 4 Y2K Multi-Page Experience**:
    - Added `react-router-dom`, `framer-motion`, and `recharts` with 5 routes (`/`, `/audit`, `/dashboard`, `/protect`, `/methodology`), `PixelatedDissolve` (24×14 Fisher-Yates grid) and `DitheredCurtain` (Bayer 4×4 canvas dither for `/audit` → `/dashboard`), `prefers-reduced-motion` fallback, and `category_scores` in `AuditResponse`.
13. **Multi-Jurisdiction Support (Karnataka & Maharashtra)**:
    - Added `jurisdiction: Literal["karnataka", "maharashtra"] = "karnataka"` to `AuditRequest` and `jurisdiction: str = "karnataka"` to `AuditResponse`.
    - Startup hash cache in `audit_engine.py` is strictly gated on `jurisdiction == "karnataka"` so Maharashtra requests always run a live Gemini call against `maharashtra_tenancy_law.txt`.
14. **Live `Chat.exe` Endpoint (`POST /api/chat`)**:
    - Added `ask_legal_bot(message, jurisdiction)` in `gemini_client.py` and `POST /api/chat` in `main.py`, reusing `_load_grounding_data(jurisdiction)` from `audit_engine.py`.
    - Always returns HTTP `200` with `{ "reply": str }`, degrading gracefully to the friendly fallback message on any Gemini or network error.
    - Updated `ChatExe.jsx` to call `POST /api/chat`, show `"LegalBot is typing..."`, and fall back cleanly on fetch errors.
15. **Rainbow Stretching Footer Transition (`RainbowFooterTransition.jsx`)**:
    - Replaced `PixelatedDissolve` and `DitheredCurtain` in `PageTransition.jsx` with `RainbowFooterTransition` uniformly across all routes (~820ms total: 350ms rise + 120ms hold + 350ms recede, with `prefers-reduced-motion` falling back to a 200ms fade).
