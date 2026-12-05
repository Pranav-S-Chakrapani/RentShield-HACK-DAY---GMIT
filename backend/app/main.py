import io

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from .audit_engine import run_audit
from .certificate_generator import generate_move_in_certificate
from .models import AuditRequest, AuditResponse

app = FastAPI(title="RentShield API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Master-Hash"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/audit", response_model=AuditResponse)
async def audit_agreement(request: AuditRequest) -> AuditResponse:
    try:
        return await run_audit(request.agreement_text)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Audit failed: {exc}",
        ) from exc


@app.post("/api/move-in-certificate")
async def create_move_in_certificate(
    photos: list[UploadFile] = File(...),
    property_address: str = Form(...),
    tenant_name: str = Form(...),
) -> StreamingResponse:
    photo_payloads: list[tuple[str, bytes]] = []
    for photo in photos:
        raw_bytes = await photo.read()
        photo_payloads.append((photo.filename or "photo.jpg", raw_bytes))

    try:
        pdf_bytes, master_hash = generate_move_in_certificate(
            photos=photo_payloads,
            property_address=property_address,
            tenant_name=tenant_name,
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
