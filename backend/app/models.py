from typing import Literal
from pydantic import BaseModel, Field


class AuditRequest(BaseModel):
    agreement_text: str = Field(..., min_length=1, description="Plain text of the rental agreement")


class ExtractedTerms(BaseModel):
    rent: str
    deposit: str
    lock_in: str
    notice_period: str
    maintenance: str
    exit_clause: str


class FlaggedClause(BaseModel):
    clause: str
    issue: str
    severity: Literal["low", "medium", "high"]
    law_reference: str


class Redline(BaseModel):
    original_clause: str
    suggested_replacement: str


class AuditResponse(BaseModel):
    risk_score: int = Field(..., ge=0, le=100)
    risk_label: Literal["Low", "Moderate", "High", "Critical"]
    summary: str
    summary_en: str
    summary_kn: str
    action_items_en: list[str]
    action_items_kn: list[str]
    extracted_terms: ExtractedTerms
    flagged_clauses: list[FlaggedClause]
    redlines: list[Redline]
    negotiation_script: str
    partial_failure: list[str] = Field(default_factory=list)
