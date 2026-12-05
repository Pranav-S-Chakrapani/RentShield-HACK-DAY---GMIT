import hashlib
import json
import time
from pathlib import Path

from .gemini_client import generate_json
from .models import AuditResponse, CategoryScores, ExtractedTerms, FlaggedClause, Redline

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
LAW_FILES = {
    "karnataka": DATA_DIR / "karnataka_tenancy_law.txt",
    "maharashtra": DATA_DIR / "maharashtra_tenancy_law.txt",
}
TEMPLATES_PATH = DATA_DIR / "fair_clause_templates.json"
CACHE_DIR = DATA_DIR / "cached_responses"

_SAMPLE_CACHE_MAP: dict[str, Path] = {}
for _sample_name, _cache_name in (
    ("sample_predatory.txt", "predatory_response.json"),
    ("sample_fair.txt", "fair_response.json"),
    ("sample_borderline.txt", "borderline_response.json"),
):
    _sample_path = DATA_DIR / _sample_name
    _cache_path = CACHE_DIR / _cache_name
    if _sample_path.exists() and _cache_path.exists():
        _norm = _sample_path.read_text(encoding="utf-8").strip().lower()
        _h = hashlib.sha256(_norm.encode("utf-8")).hexdigest()
        _SAMPLE_CACHE_MAP[_h] = _cache_path


def _load_grounding_data(jurisdiction: str = "karnataka") -> tuple[str, str]:
    law_path = LAW_FILES.get(jurisdiction, LAW_FILES["karnataka"])
    law_text = law_path.read_text(encoding="utf-8")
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


def _compute_category_scores(flagged_clauses: list[dict]) -> CategoryScores:
    # Start each category at 100 (fair) and subtract per matching flagged clause: high=-40, medium=-25, low=-10
    penalties = {"high": 40, "medium": 25, "low": 10}
    scores = {
        "rent_fairness": 100,
        "deposit_terms": 100,
        "notice_period": 100,
        "maintenance_split": 100,
        "exit_clause_fairness": 100,
    }
    for fc in flagged_clauses:
        text = f"{fc.get('clause', '')} {fc.get('issue', '')}".lower()
        sev = str(fc.get("severity", "medium")).lower()
        deduction = penalties.get(sev, 20)
        if any(k in text for k in ("rent", "escalat", "increase")):
            scores["rent_fairness"] = max(0, scores["rent_fairness"] - deduction)
        if any(k in text for k in ("deposit", "refund", "forfeit")):
            scores["deposit_terms"] = max(0, scores["deposit_terms"] - deduction)
        if "notice" in text:
            scores["notice_period"] = max(0, scores["notice_period"] - deduction)
        if any(k in text for k in ("maint", "repair", "plumb", "electric", "roof")):
            scores["maintenance_split"] = max(0, scores["maintenance_split"] - deduction)
        if any(k in text for k in ("exit", "terminat", "evict", "lock-in", "lock in")):
            scores["exit_clause_fairness"] = max(0, scores["exit_clause_fairness"] - deduction)
    return CategoryScores(**scores)


async def run_audit(agreement_text: str, jurisdiction: str = "karnataka") -> AuditResponse:
    t0 = time.monotonic()
    jurisdiction = jurisdiction if jurisdiction in LAW_FILES else "karnataka"
    if jurisdiction == "karnataka":
        norm_hash = hashlib.sha256(agreement_text.strip().lower().encode("utf-8")).hexdigest()
        if norm_hash in _SAMPLE_CACHE_MAP:
            cached_data = json.loads(_SAMPLE_CACHE_MAP[norm_hash].read_text(encoding="utf-8"))
            cached_data["jurisdiction"] = "karnataka"
            elapsed = time.monotonic() - t0
            print(f"[AuditPipeline] CACHE_HIT jurisdiction=karnataka elapsed={elapsed:.4f}s")
            return AuditResponse(**cached_data)

    print(f"[AuditPipeline] LIVE_CALL jurisdiction={jurisdiction}")
    law_text, templates_str = _load_grounding_data(jurisdiction)
    law_label = "Maharashtra Rent Control Act, 1999" if jurisdiction == "maharashtra" else "Karnataka Rent Act, 1999"

    prompt = f"""You are RentShield, an expert Indian residential tenancy legal auditor specializing in {jurisdiction.title()} tenancy law ({law_label}).
Analyze the rental agreement against the {jurisdiction.title()} Tenancy Law grounding text and Fair Clause Templates.

--- {jurisdiction.upper()} TENANCY LAW ---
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
    category_scores = _compute_category_scores(flagged_list)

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
        category_scores=category_scores,
        jurisdiction=jurisdiction,
        partial_failure=[],
    )
