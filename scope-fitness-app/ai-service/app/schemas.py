from typing import Any, Dict, Optional
from pydantic import BaseModel

class AiRequest(BaseModel):
    message: str
    intent: Optional[str] = "chat"
    context: Optional[Dict[str, Any]] = None

class AiResponse(BaseModel):
    answer: str
    provider: str = "fallback"
    safety_notice: Optional[str] = None
