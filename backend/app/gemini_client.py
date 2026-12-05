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


CHAT_FALLBACK = (
    "Hmm, I couldn't reach my legal brain just now — try the Audit page for a "
    "full law-grounded risk report instead!"
)


def ask_legal_bot(message: str, jurisdiction: str = "karnataka") -> str:
    """Answer a tenancy question grounded in the selected state's law file."""
    from .audit_engine import _load_grounding_data

    try:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            return CHAT_FALLBACK

        law_text, _ = _load_grounding_data(jurisdiction)
        client = genai.Client(
            api_key=api_key,
            http_options=types.HttpOptions(timeout=TIMEOUT_MS),
        )
        prompt = (
            "You are a helpful assistant answering general questions about Indian "
            f"tenancy law, grounded ONLY in the following legal text:\n\n{law_text}\n\n"
            "Answer in 1-3 short sentences, plain language, no legal jargon. "
            "If the question is unrelated to tenancy/rental law, politely redirect "
            "to that topic. If you don't know based on the grounding text provided, "
            "say so honestly rather than guessing.\n\n"
            f"User question: {message}"
        )
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(temperature=0.2),
        )
        reply = (response.text or "").strip()
        return reply if reply else CHAT_FALLBACK
    except Exception:
        return CHAT_FALLBACK
