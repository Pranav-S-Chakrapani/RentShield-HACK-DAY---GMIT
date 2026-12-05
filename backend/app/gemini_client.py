import json
import os
import re
import time
from datetime import datetime, timezone
from typing import Any

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv(override=True)
_loaded_key = os.getenv("GEMINI_API_KEY") or ""
print(f"[Gemini] Loaded GEMINI_API_KEY=...{_loaded_key[-4:] if len(_loaded_key) >= 4 else 'NONE'}")

MODEL_NAME = "gemini-flash-latest"
TIMEOUT_MS = 60_000  # 60s timeout in milliseconds per google-genai HttpOptions(timeout=...)


def _strip_markdown_fences(text: str) -> str:
    """Remove leading/trailing markdown code fences if present."""
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*\n?", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\n?```\s*$", "", cleaned)
    return cleaned.strip()


def generate_json(prompt: str) -> dict[str, Any]:
    """Call Gemini with 30s timeout, strip markdown fences, and retry once on failure."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY environment variable is not set.")

    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(timeout=TIMEOUT_MS),
    )

    last_error: Exception | None = None
    for attempt in range(2):
        current_prompt = (
            prompt
            if attempt == 0
            else f"{prompt}\n\nIMPORTANT: Return ONLY valid JSON, no markdown fences, no commentary."
        )
        start_ts = datetime.now(timezone.utc).isoformat()
        t0 = time.monotonic()
        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=current_prompt,
                config=types.GenerateContentConfig(
                    temperature=0.1,
                    response_mime_type="application/json",
                ),
            )
            elapsed = time.monotonic() - t0
            end_ts = datetime.now(timezone.utc).isoformat()
            print(
                f"[Gemini] attempt={attempt + 1} start={start_ts} end={end_ts} elapsed={elapsed:.2f}s"
            )
            raw_text = response.text or ""
            cleaned = _strip_markdown_fences(raw_text)
            return json.loads(cleaned)
        except Exception as exc:
            elapsed = time.monotonic() - t0
            end_ts = datetime.now(timezone.utc).isoformat()
            print(
                f"[Gemini] attempt={attempt + 1} FAILED start={start_ts} end={end_ts} elapsed={elapsed:.2f}s error={exc}"
            )
            last_error = exc

    raise RuntimeError(f"Gemini JSON generation failed after 2 attempts: {last_error}")
