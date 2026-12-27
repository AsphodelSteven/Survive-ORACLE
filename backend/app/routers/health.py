from fastapi import APIRouter
from app.config import settings
from app.llm.ollama_client import check_ollama

router = APIRouter()


@router.get("/health")
async def health():
    ollama_ok = await check_ollama()
    try:
        from app.vector_store.store import get_chroma_client
        get_chroma_client()
        chroma_ok = True
    except Exception:
        chroma_ok = False

    status = "ok" if (ollama_ok and chroma_ok) else "degraded"
    return {
        "status": status,
        "ollama_reachable": ollama_ok,
        "chroma_ok": chroma_ok,
        "model": settings.ollama_model,
    }


@router.get("/index/stats")
def index_stats():
    try: 
        from app.vector_store.store import list_collections_info
        sources = list_collections_info()
    except Exception:
        sources = []

    return {
        "total_sources": len(sources),
        "total_chunks": sum(s.get("chunk_count", 0) for s in sources),
        "sources": sources,
    }
