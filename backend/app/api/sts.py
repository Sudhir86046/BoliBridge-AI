"""STS endpoint — audio in -> STT -> (echo) -> TTS -> audio out.

Toy conversation: transcribes user audio, then synthesizes the same word
back. Real orchestrator (LLM) can replace the `_respond` function later.
"""
import io
import uuid

import numpy as np
import soundfile as sf
import torch
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.api.deps import APIKeyContext, require_api_key
from app.db.session import get_db
from app.services import tts_service
from app.services.usage import record_usage

# Reuse STT model loader
from app.api import stt as stt_module

router = APIRouter(prefix="/v1/sts", tags=["sts"])


def _respond(text: str) -> str:
    """Toy response logic: echo the user. Replace with LLM later."""
    if not text.strip():
        return "hello"
    # Return only words the TTS model knows
    known = {"yes", "no", "hello", "bye", "go", "stop", "ok", "hi"}
    words = text.lower().split()
    for w in words:
        if w in known:
            return w
    return "hello"


@router.post("/converse")
async def converse(
    file: UploadFile = File(...),
    ctx: APIKeyContext = Depends(require_api_key),
    db: Session = Depends(get_db),
):
    """Full STT -> response -> TTS round trip in one API call."""
    raw = await file.read()
    if not raw:
        raise HTTPException(400, "Empty file")

    # --- 1. Load audio (soundfile, no torchcodec) ---
    try:
        data, sr = sf.read(io.BytesIO(raw), dtype="float32", always_2d=False)
    except Exception as e:
        raise HTTPException(400, f"Could not decode audio: {e}")

    if data.ndim > 1:
        data = data.mean(axis=1)
    waveform = torch.from_numpy(np.ascontiguousarray(data)).float().unsqueeze(0)
    if sr != 16000:
        import torchaudio
        waveform = torchaudio.functional.resample(waveform, sr, 16000)
    waveform = waveform.squeeze(0)
    duration_in = waveform.shape[0] / 16000

    # --- 2. STT (reuse model from stt.py) ---
    stt_module._load()
    with torch.no_grad():
        mel = stt_module._feat(waveform.unsqueeze(0))
        logits = stt_module._model(mel)
        ids = logits.argmax(dim=-1)[0].tolist()
        user_text = stt_module._tokenizer.decode(ids)

    # --- 3. Orchestrate (toy echo) ---
    response_text = _respond(user_text)

    # --- 4. TTS ---
    try:
        audio_bytes, duration_out = tts_service.synthesize(response_text)
    except Exception as e:
        raise HTTPException(500, f"TTS failed: {e}")

    # --- 5. Billing: STT seconds + TTS chars ---
    request_id = str(uuid.uuid4())
    stt_units = max(1, int(duration_in))
    tts_units = len(response_text)
    total_units = stt_units + tts_units

    try:
        record_usage(
            db,
            organization_id=ctx.project.organization_id,
            project_id=ctx.project.id,
            api_key_id=ctx.api_key.id,
            product_code="sts",
            units=total_units,
            request_id=request_id,
        )
    except Exception as e:
        raise HTTPException(402, f"Billing failed: {e}")

    return Response(
        content=audio_bytes,
        media_type="audio/wav",
        headers={
            "X-User-Text": user_text,
            "X-Response-Text": response_text,
            "X-Duration-In": f"{duration_in:.3f}",
            "X-Duration-Out": f"{duration_out:.3f}",
            "X-Cost-Units": str(total_units),
            "X-Request-Id": request_id,
            "Content-Disposition": f'attachment; filename="sts-{request_id[:8]}.wav"',
        },
    )
