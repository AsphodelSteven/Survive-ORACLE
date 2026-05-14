from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.power.manager import get_power_manager, PowerMode

router = APIRouter()


class PowerRequest(BaseModel):
    mode: str


@router.get("/power")
def get_power():
    return get_power_manager().to_dict()


@router.post("/power")
def set_power(req: PowerRequest):
    try:
        mode = PowerMode(req.mode.upper())
    except ValueError:
        raise HTTPException(400, f"Invalid mode: {req.mode}. Use GPU or CPU.")

    pm = get_power_manager()
    pm.set_mode(mode)

    from app.embeddings.embedder import reload_embedder
    reload_embedder()

    return pm.to_dict()
