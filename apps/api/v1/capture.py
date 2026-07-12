from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter
from pydantic import BaseModel


router = APIRouter(prefix="/api/v1/capture", tags=["capture"])


class CaptureSessionCreateRequest(BaseModel):
    platform: str
    meeting_url: str | None = None
    meeting_title: str | None = None
    tab_id: int


class CaptureSessionCreateResponse(BaseModel):
    session_id: str
    status: str
    started_at: str


@router.post("/session", response_model=CaptureSessionCreateResponse)
def create_capture_session(payload: CaptureSessionCreateRequest):
    return CaptureSessionCreateResponse(
        session_id=str(uuid4()),
        status="started",
        started_at=datetime.now(timezone.utc).isoformat()
    )