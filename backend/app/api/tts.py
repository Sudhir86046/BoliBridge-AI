"""TTS endpoint — text -> WAV using the trained toy model."""
import uuid

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import APIKeyContext, require_api_key
from app.db.session import get_db
from app.services import tts_service
from app.services.usage import record_usage

router = APIRouter(prefix="/v1/tts", tags=["tts"])

MAX_TEXT_LENGTH = 200


class TTSRequest(BaseModel):
    text: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH)
    voice: str = Field(default="toy-1")


@router.post("/synthesize")
def synthesize(
    payload: TTSRequest,
    ctx: APIKeyContext = Depends(require_api_key),
    db: Session = Depends(get_db),
):
    try:
        audio_bytes, duration = tts_service.synthesize(payload.text)
    except FileNotFoundError as e:
        raise HTTPException(503, f"TTS model unavailable: {e}")
    except Exception as e:
        raise HTTPException(500, f"Synthesis failed: {e}")

    request_id = str(uuid.uuid4())
    units = len(payload.text)  # 1 unit per character

    try:
        record_usage(
            db,
            organization_id=ctx.project.organization_id,
            project_id=ctx.project.id,
            api_key_id=ctx.api_key.id,
            product_code="tts",
            units=units,
            request_id=request_id,
        )
    except Exception as e:
        raise HTTPException(402, f"Billing failed: {e}")

    return Response(
        content=audio_bytes,
        media_type="audio/wav",
        headers={
            "X-Model": "bolibridge-tts-toy-v0.1",
            "X-Duration-Seconds": f"{duration:.3f}",
            "X-Cost-Units": str(units),
            "X-Request-Id": request_id,
            "Content-Disposition": f'attachment; filename="tts-{request_id[:8]}.wav"',
        },
    )
