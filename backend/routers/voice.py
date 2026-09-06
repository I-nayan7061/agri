from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import ai_engine

router = APIRouter(prefix="/api/voice", tags=["voice"])

class VoiceQueryRequest(BaseModel):
    query: str
    language: Optional[str] = "mr" # 'hi', 'mr', 'en'

@router.post("/query")
@router.post("/ask")
def process_voice_query(req: VoiceQueryRequest):
    result = ai_engine.process_voice_query(req.query, req.language)
    return result

