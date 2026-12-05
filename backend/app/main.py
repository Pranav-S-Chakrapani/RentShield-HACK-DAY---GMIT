import io
import json

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from pypdf import PdfReader

from .audit_engine import run_audit
from .certificate_generator import generate_move_in_certificate
from .gemini_client import ask_legal_bot
from .models import AuditRequest, AuditResponse

app = FastAPI(title="RentShield API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://rentshield-hack-day-gmit.onrender.com",
        "https://rent-shield-hack-day-gmit.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Master-Hash"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


def _extract_pdf_text(raw_bytes: bytes) -> str:
    try:
        reader = PdfReader(io.BytesIO(raw_bytes))
        pages_text = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages_text).strip()
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Could not extract readable text from this PDF. Try pasting the text directly instead.",
        ) from exc


@app.post("/api/audit", response_model=AuditResponse)
async def audit_agreement(request: Request) -> AuditResponse:
    content_type = request.headers.get("content-type", "")
    agreement_text = ""
    jurisdiction = "karnataka"

    if "multipart/form-data" in content_type:
        form = await request.form()
        jurisdiction = str(form.get("jurisdiction") or "karnataka").lower()
        agreement_file = form.get("agreement_file")
        if not agreement_file or not hasattr(agreement_file, "read"):
            raise HTTPException(
                status_code=400,
                detail="Could not extract readable text from this PDF. Try pasting the text directly instead.",
            )
        raw_bytes = await agreement_file.read()
        agreement_text = _extract_pdf_text(raw_bytes)
        if not agreement_text:
            raise HTTPException(
                status_code=400,
                detail="Could not extract readable text from this PDF. Try pasting the text directly instead.",
            )
    else:
        try:
            body = await request.json()
            parsed = AuditRequest(**body)
            agreement_text = parsed.agreement_text
            jurisdiction = parsed.jurisdiction
        except Exception as exc:
            raise HTTPException(status_code=422, detail=f"Invalid request body: {exc}") from exc

    try:
        return await run_audit(agreement_text, jurisdiction=jurisdiction)
    except Exception as exc:
        msg = str(exc)
        if any(code in msg for code in ("429", "RESOURCE_EXHAUSTED", "503", "UNAVAILABLE", "504", "DEADLINE_EXCEEDED")):
            raise HTTPException(
                status_code=503,
                detail="Live API temporarily unavailable — quota or rate limit reached. Try again shortly, or use one of the three demo sample agreements in backend/data/ for an instant result.",
            ) from exc
        raise HTTPException(
            status_code=500,
            detail=f"Audit failed: {exc}",
        ) from exc


@app.post("/api/move-in-certificate")
async def create_move_in_certificate(
    photos: list[UploadFile] = File(...),
    property_address: str = Form(...),
    tenant_name: str = Form(...),
    audit_summary: str | None = Form(None),
) -> StreamingResponse:
    parsed_summary: dict | None = None
    if audit_summary:
        try:
            parsed_summary = json.loads(audit_summary)
        except json.JSONDecodeError as exc:
            raise HTTPException(status_code=400, detail="Invalid audit_summary JSON.") from exc

    photo_payloads: list[tuple[str, bytes]] = []
    for photo in photos:
        raw_bytes = await photo.read()
        photo_payloads.append((photo.filename or "photo.jpg", raw_bytes))

    try:
        pdf_bytes, master_hash = generate_move_in_certificate(
            photos=photo_payloads,
            property_address=property_address,
            tenant_name=tenant_name,
            audit_summary=parsed_summary,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Certificate generation failed: {exc}",
        ) from exc

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="move_in_certificate.pdf"',
            "X-Master-Hash": master_hash,
        },
    )


class ChatRequest(BaseModel):
    message: str
    jurisdiction: str = "karnataka"


@app.post("/api/chat")
def chat_endpoint(request: ChatRequest) -> dict[str, str]:
    reply = ask_legal_bot(request.message, request.jurisdiction)
    return {"reply": reply}
