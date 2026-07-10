from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/info")
async def info() -> dict[str, str]:
    return {
        "service": "Meeting Copilot API",
        "stage": "bootstrap",
        "provider": "azure-first",
    }