import json
import time
from pathlib import Path

from .gemini_client import generate_json
from .models import AuditResponse, ExtractedTerms, FlaggedClause, Redline

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
LAW_PATH = DATA_DIR / "karnataka_tenancy_law.txt"
TEMPLATES_PATH = DATA_DIR / "fair_clause_templates.json"


def _load_grounding_data() -> tuple[str, str]:
    law_text = LAW_PATH.read_text(encoding="utf-8")
    templates_data = json.loads(TEMPLATES_PATH.read_text(encoding="utf-8"))
    templates_str = json.dumps(templates_data, indent=2, ensure_ascii=False)
    return law_text, templates_str


def _compute_risk_score(flagged_clauses: list[dict]) -> tuple[int, str]:
    # Weighted: high = +20, medium = +10, low = +5, capped at 100
    weights = {"high": 20, "medium": 10, "low": 5}
    score = sum(weights.get(str(c.get("severity", "")).lower(), 0) for c in flagged_clauses)
    score = min(score, 100)

    # Assumption: risk_label thresholds: 0-20 Low, 21-45 Moderate, 46-70 High, 71-100 Critical
    if score <= 20:
        label = "Low"
    elif score <= 45:
        label = "Moderate"
    elif score <= 70:
        label = "High"
    else:
        label = "Critical"
    return score, label


async def run_audit(agreement_text: str) -> AuditResponse:
    t0 = time.monotonic()
    law_text, templates_str = _load_grounding_data()

    prompt = f"""You are RentShield, an expert Indian residential tenancy legal auditor specializing in Karnataka tenancy law.
Analyze the rental agreement against the Karnataka Tenancy Law grounding text and Fair Clause Templates.

--- KARNATAKA TENANCY LAW ---
{law_text}

--- FAIR CLAUSE TEMPLATES ---
{templates_str}

--- RENTAL AGREEMENT ---
{agreement_text}

INSTRUCTIONS:
1. Extract key terms: rent, deposit, lock_in, notice_period, maintenance, exit_clause (use "Not specified" if missing).
2. Compare against Karnataka Tenancy Law and flag clauses per the grounding reference:
   - Do NOT say a large deposit amount is "illegal" or "exceeds a cap" (Karnataka has no statutory deposit cap). Instead, frame deposit issues as: "deposit is high relative to market norms; the absence of a written return timeline is the actual compliance/fairness risk, not the amount."
   - Cite only real statutory references from the grounding text (Karnataka Rent Act, 1999 — Sections 7, 8, 9, 11, 12, 15, 16, 17, 25, 26, 27, 28, 46; Transfer of Property Act, 1882 — Section 106) in law_reference.
   - Assign severity ("low"|"medium"|"high") per the SCORING GUIDANCE in the grounding text.
3. For each flagged clause, adapt the closest Fair Clause Template into a fair redline replacement.
4. Write a 2-sentence plain-language summary in English (summary_en) and Kannada (summary_kn), plus top 3 action items in English (action_items_en) and Kannada (action_items_kn).
5. Write a polite, firm, non-confrontational 100-150 word WhatsApp/email negotiation_script from tenant to landlord proposing the redlines.

Return ONLY valid JSON:
{{
  "extracted_terms": {{"rent": "str", "deposit": "str", "lock_in": "str", "notice_period": "str", "maintenance": "str", "exit_clause": "str"}},
  "flagged_clauses": [{{"clause": "str", "issue": "str", "severity": "low|medium|high", "law_reference": "str"}}],
  "redlines": [{{"original_clause": "str", "suggested_replacement": "str"}}],
  "summary_en": "str",
  "summary_kn": "str",
  "action_items_en": ["str", "str", "str"],
  "action_items_kn": ["str", "str", "str"],
  "negotiation_script": "str"
}}"""

    raw = generate_json(prompt)
    flagged_list = raw.get("flagged_clauses", [])
    score, label = _compute_risk_score(flagged_list)

    elapsed = time.monotonic() - t0
    print(f"[AuditPipeline] single_call_elapsed={elapsed:.2f}s")

    return AuditResponse(
        risk_score=score,
        risk_label=label,
        summary=raw.get("summary_en", ""),
        summary_en=raw.get("summary_en", ""),
        summary_kn=raw.get("summary_kn", ""),
        action_items_en=raw.get("action_items_en", []),
        action_items_kn=raw.get("action_items_kn", []),
        extracted_terms=ExtractedTerms(**raw.get("extracted_terms", {})),
        flagged_clauses=[FlaggedClause(**c) for c in flagged_list],
        redlines=[Redline(**r) for r in raw.get("redlines", [])],
        negotiation_script=raw.get("negotiation_script", ""),
        partial_failure=[],
    )
