"""STT endpoint — uses the fine-tuned Whisper model for Arabic."""
import io
import uuid
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
import librosa
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from transformers import WhisperProcessor, WhisperForConditionalGeneration

from app.api.deps import APIKeyContext, require_api_key
from app.db.session import get_db
from app.services.usage import record_usage

router = APIRouter(prefix="/v1/stt", tags=["stt"])

_model = None
_processor = None

MODEL_PATH = Path(__file__).resolve().parents[3] / "model-lab" / "stt" / "whisper-arabic"

def _load():
    global _model, _processor
    if _model is not None:
        return
        
    if not MODEL_PATH.exists():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Whisper model not found at {MODEL_PATH}. Download from Kaggle first.",
        )
    
    print("Loading Whisper model... (This takes 10-15 seconds)")
    
    # Tokenizer/Processor base model se load hoga (kyunki local files nahi hain)
    _processor = WhisperProcessor.from_pretrained("openai/whisper-small", language="arabic", task="transcribe")
    
    # Model weights aapke download kiye hue folder se load honge
    _model = WhisperForConditionalGeneration.from_pretrained(str(MODEL_PATH))
    
    _model.generation_config.language = "arabic"
    _model.generation_config.task = "transcribe"
    _model.config.forced_decoder_ids = None
    _model.config.suppress_tokens = []
    _model.eval()
    print("Whisper model loaded successfully!")

@router.post("/transcribe")
async def transcribe(
    file: UploadFile = File(...),
    ctx: APIKeyContext = Depends(require_api_key),
    db: Session = Depends(get_db),
):
    _load()

    raw = await file.read()
    if not raw:
        raise HTTPException(400, "Empty file")

    try:
        data, sr = sf.read(io.BytesIO(raw), dtype="float32", always_2d=False)
    except Exception as e:
        raise HTTPException(400, f"Could not decode audio: {e}")

    if data.ndim > 1:
        data = data.mean(axis=1)
        
    if sr != 16000:
        data = librosa.resample(data, orig_sr=sr, target_sr=16000)
    
    duration_s = len(data) / 16000

    input_features = _processor(data, sampling_rate=16000, return_tensors="pt").input_features
    with torch.no_grad():
        predicted_ids = _model.generate(input_features)
    text = _processor.batch_decode(predicted_ids, skip_special_tokens=True)[0]

    request_id = str(uuid.uuid4())
    try:
        record_usage(
            db,
            organization_id=ctx.project.organization_id,
            project_id=ctx.project.id,
            api_key_id=ctx.api_key.id,
            product_code="stt",
            units=max(1, int(duration_s)),
            request_id=request_id,
        )
    except Exception as e:
        raise HTTPException(402, f"Billing failed: {e}")

    return {
        "text": text,
        "language": "ar",
        "duration_seconds": round(duration_s, 2),
        "model": "bolibridge-whisper-arabic-v1",
        "request_id": request_id,
    }
