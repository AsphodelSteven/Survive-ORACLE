from fastapi import APIRouter, HTTPException
from app.vector_store.store import list_collections_info, delete_collection

router = APIRouter()


@router.get("/sources")
def list_sources():
    try:
        return list_collections_info()
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.delete("/sources/{source_id}")
def delete_source(source_id: str):
    try: 
        sources = list_collections_info()
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))

    match = next((s for s in sources if s.get("id") == source_id), None)
    if not match:
        raise HTTPException(404, "Source not found")

    file_path = (match.get("file_path") or "").strip()
    if not file_path:
        raise HTTPException(400, "Source has no associated file path to delete")

    delete_collection(match["file_path"])
    return {"ok": True}
