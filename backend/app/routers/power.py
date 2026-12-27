import asyncio
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.power.manager import PowerMode, get_power_manager

router = APIRouter()
_power_lock = asyncio.Lock()

class PowerRequest(BaseModel):
    mode: str

@router.get("/power")
def get_power():
    return get_power_manager().to_dict()

@router.post("/power")
async def set_power(req: PowerRequest):
    try:
        mode = PowerMode(req.mode.strip().upper())
    except ValueError:
        raise HTTPException(400, f"Invalid mode: {req.mode}. Use GPU or CPU.")

    async with _power_lock:
        pm = get_power_manager()
        pm.set_mode(mode)

        try: 
            from app.embeddings.embedder import reload_embedder
            reload_embedder()
        except Exception as exc:
            raise HTTPException(500, f"Failed to reload embedder for {mode.value}: {exc}")

    return pm.to_dict()