import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from app.config import settings
from app.embeddings.embedder import get_embedder
from app.vector_store.store import search
from app.llm.ollama_client import stream_generate
from app.llm.prompt_builder import build_prompt
from app.citation.engine import build_citations

router = APIRouter()


class ChatRequest(BaseModel):
    query: str


async def _generate_stream(query: str):

# stream search try-catch block
    embedder = get_embedder()
    try:
        query_emb = embedder.embed_one(query)
        results = search(query_emb, top_k=settings.top_k_results)
        chunks = results.chunks
        system_prompt, prompt = build_prompt(query, chunks)
    except Exception as e:
        print(f"Error occurred during retrieval/prompt build: {e}")
        yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
        return

    try:
        async for token in stream_generate(prompt, system_prompt):
            event = json.dumps({"type": "token", "text": token})
            yield f"data: {event}\n\n"
    except Exception as e:
        print(f"Error occurred during LLM stream: {e}")
        yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
        return

    citations = build_citations(chunks)
    yield f"data: {json.dumps({'type': 'citations', 'citations': citations})}\n\n"
    yield f"data: {json.dumps({'type': 'done'})}\n\n"


@router.post("/chat")
async def chat(req: ChatRequest):
    return StreamingResponse(
        _generate_stream(req.query),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
