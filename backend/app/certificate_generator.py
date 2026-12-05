import hashlib
import io
from datetime import datetime, timezone

from PIL import Image, UnidentifiedImageError
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

RISK_COLORS = {
    "Low": colors.HexColor("#10b981"),
    "Moderate": colors.HexColor("#f59e0b"),
    "High": colors.HexColor("#f97316"),
    "Critical": colors.HexColor("#ef4444"),
}


def generate_move_in_certificate(
    photos: list[tuple[str, bytes]],
    property_address: str,
    tenant_name: str,
    audit_summary: dict | None = None,
) -> tuple[bytes, str]:
    """Hash move-in photos, build thumbnails, compute master hash, and render PDF."""
    if not photos:
        raise ValueError("At least one photo is required.")
    if len(photos) > 10:
        raise ValueError("A maximum of 10 photos is allowed.")

    processed_items: list[dict] = []
    for filename, raw_bytes in photos:
        if not raw_bytes:
            raise ValueError(f"Uploaded file '{filename}' is empty.")

        sha256_hex = hashlib.sha256(raw_bytes).hexdigest()
        hashed_at = datetime.now(timezone.utc).isoformat()

        try:
            with Image.open(io.BytesIO(raw_bytes)) as img:
                rgb_img = img.convert("RGB")
                if rgb_img.width > 400:
                    ratio = 400 / rgb_img.width
                    new_height = max(1, int(rgb_img.height * ratio))
                    rgb_img = rgb_img.resize((400, new_height), Image.Resampling.LANCZOS)
                thumb_buf = io.BytesIO()
                rgb_img.save(thumb_buf, format="JPEG", quality=85)
                thumb_buf.seek(0)
        except (UnidentifiedImageError, OSError) as exc:
            raise ValueError(f"File '{filename}' is not a valid image.") from exc

        processed_items.append(
            {
                "filename": filename,
                "sha256": sha256_hex,
                "timestamp": hashed_at,
                "thumb_buf": thumb_buf,
            }
        )

    # Concatenate all SHA-256 hex digests in upload order and SHA-256 the combined
    # string: changing ANY photo invalidates the master hash, which is what makes
    # the set verifiable as a whole.
    combined_hashes = "".join(item["sha256"] for item in processed_items)
    master_hash = hashlib.sha256(combined_hashes.encode("utf-8")).hexdigest()
    generation_ts = datetime.now(timezone.utc).isoformat()

    pdf_buf = io.BytesIO()
    c = canvas.Canvas(pdf_buf, pagesize=A4)
    page_w, page_h = A4
    margin = 0.65 * inch
    y = page_h - margin

    # Title & Tenant Info
    c.setFont("Helvetica-Bold", 18)
    c.drawString(margin, y, "Move-In Condition Certificate")
    y -= 24

    c.setFont("Helvetica", 10)
    c.drawString(margin, y, f"Tenant Name: {tenant_name}")
    y -= 15
    c.drawString(margin, y, f"Property Address: {property_address}")
    y -= 15
    c.drawString(margin, y, f"Generated (UTC): {generation_ts}")
    y -= 20

    # VALIDATION SUMMARY box near top
    box_h = 54
    c.setStrokeColor(colors.HexColor("#334155"))
    c.setFillColor(colors.HexColor("#f8fafc"))
    c.rect(margin, y - box_h, page_w - 2 * margin, box_h, stroke=1, fill=1)
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 9.5)
    c.drawString(margin + 8, y - 14, "VALIDATION SUMMARY")
    c.setFont("Helvetica", 8.5)
    c.drawString(
        margin + 8,
        y - 28,
        f"Photos Processed: {len(processed_items)} | All SHA-256 hashes computed successfully.",
    )
    c.setFont("Courier", 7.5)
    c.drawString(margin + 8, y - 42, f"Master Hash: {master_hash}")
    y -= box_h + 18

    # Optional LINKED TENANCY RISK SUMMARY
    if audit_summary:
        if y < 180:
            c.showPage()
            y = page_h - margin

        c.setFont("Helvetica-Bold", 11)
        c.drawString(margin, y, "LINKED TENANCY RISK SUMMARY")
        y -= 16

        r_score = audit_summary.get("risk_score", 0)
        r_label = str(audit_summary.get("risk_label", "Moderate"))
        r_color = RISK_COLORS.get(r_label, colors.black)
        c.setFillColor(r_color)
        c.setFont("Helvetica-Bold", 11)
        c.drawString(margin, y, f"Risk Score: {r_score}/100 ({r_label} Risk)")
        c.setFillColor(colors.black)
        y -= 16

        for fc in audit_summary.get("flagged_clauses", []):
            if y < 90:
                c.showPage()
                y = page_h - margin
            sev = str(fc.get("severity", "medium")).upper()
            issue = str(fc.get("issue", ""))[:110]
            law_ref = str(fc.get("law_reference", ""))[:60]
            c.setFont("Helvetica-Bold", 8)
            c.drawString(margin, y, f"[{sev}]")
            c.setFont("Helvetica", 8)
            c.drawString(margin + 46, y, f"{issue} ({law_ref})")
            y -= 12

        audit_ts = audit_summary.get("timestamp", generation_ts)
        c.setFont("Helvetica-Oblique", 8)
        c.drawString(
            margin,
            y - 2,
            f"This risk summary reflects the tenancy agreement reviewed on {audit_ts}.",
        )
        y -= 11
        c.drawString(
            margin,
            y,
            "Combined with the move-in photo evidence below, this certificate documents both the agreement's known risk factors and the verified property condition at move-in.",
        )
        y -= 20

    # Photo Thumbnails & Hashes
    for idx, item in enumerate(processed_items, start=1):
        if y < 190:
            c.showPage()
            y = page_h - margin

        c.setFont("Helvetica-Bold", 10)
        c.drawString(margin, y, f"Photo {idx}: {item['filename']}")
        y -= 12

        img_reader = ImageReader(item["thumb_buf"])
        iw, ih = img_reader.getSize()
        draw_w = min(220, iw)
        draw_h = draw_w * (ih / iw) if iw else 120
        if draw_h > 140:
            draw_h = 140
            draw_w = draw_h * (iw / ih)

        c.drawImage(img_reader, margin, y - draw_h, width=draw_w, height=draw_h)
        y -= draw_h + 14

        c.setFont("Courier", 8)
        c.drawString(margin, y, f"SHA-256: {item['sha256']}")
        y -= 12
        c.setFont("Helvetica", 8)
        c.drawString(margin, y, f"Hashed (UTC): {item['timestamp']}")
        y -= 20

    if y < 80:
        c.showPage()
        y = page_h - margin

    c.setFont("Helvetica-Oblique", 8.5)
    footer_lines = [
        f"This certificate's master hash can be used to verify that none of the included photos have been altered since {generation_ts}.",
        "Save this PDF and the original photos together as evidence.",
    ]
    for line in footer_lines:
        c.drawString(margin, y, line)
        y -= 12

    c.save()
    pdf_buf.seek(0)
    return pdf_buf.getvalue(), master_hash
