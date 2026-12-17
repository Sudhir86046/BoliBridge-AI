"""TTS Service using Facebook's MMS-TTS (Arabic) for real human voice."""
import io
import torch
import scipy.io.wavfile
import numpy as np
from transformers import VitsModel, AutoTokenizer

_model = None
_tokenizer = None

def _load():
    global _model, _tokenizer
    if _model is not None:
        return
    
    print("Loading MMS-TTS Model (Arabic)... (This takes 10-15 seconds)")
    # Facebook ka state-of-the-art VITS model Arabic ke liye
    model_name = "facebook/mms-tts-ara"
    _tokenizer = AutoTokenizer.from_pretrained(model_name)
    _model = VitsModel.from_pretrained(model_name)
    print("✅ MMS-TTS Model loaded successfully!")

def synthesize(text: str) -> tuple[bytes, float]:
    """Returns (wav_bytes, duration_seconds)."""
    _load()
    
    inputs = _tokenizer(text, return_tensors="pt")
    with torch.no_grad():
        output = _model(**inputs).waveform
        
    # Convert tensor to numpy array
    wave = output.cpu().numpy().flatten()
    
    # Audio ko WAV format me convert karo
    buf = io.BytesIO()
    scipy.io.wavfile.write(buf, rate=_model.config.sampling_rate, data=wave)
    wav_bytes = buf.getvalue()
    
    duration = len(wave) / _model.config.sampling_rate
    return wav_bytes, duration
