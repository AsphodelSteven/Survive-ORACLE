from fastapi import APIRouter, HTTPException
from app.vector_store.store import list_collections_info, delete_collection

router = APIRouter()


@router.get("/sources")
def list_sources():
    return list_collections_info()


@router.delete("/sources/{source_id}")
def delete_source(source_id: str):
    sources = list_collections_info()
    match = next((s for s in sources if s["id"] == source_id), None)
    if not match:
        raise HTTPException(404, "Source not found")
    delete_collection(match["file_path"])
    return {"ok": True}
