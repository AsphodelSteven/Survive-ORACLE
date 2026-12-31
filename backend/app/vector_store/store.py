import uuid
import hashlib
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
import chromadb
from chromadb.config import Settings as ChromaSettings
from datetime import datetime, timezone

from app.vector_store.schemas import Chunk, StoredChunk, SearchResult

_client: Optional[chromadb.PersistentClient] = None


def get_chroma_client() -> chromadb.PersistentClient:
    global _client
    if _client is None:
        from app.config import settings
        settings.chroma_dir.mkdir(parents=True, exist_ok=True)
        _client = chromadb.PersistentClient(
            path=str(settings.chroma_dir),
            settings=ChromaSettings(anonymized_telemetry=False),
        )
    return _client


def _collection_name(source_path: str) -> str:
    stem = Path(source_path).stem
    safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in stem).strip("_")
    digest = hashlib.sha256(source_path.encode("utf-8")).hexdigest()[:8]
    prefix = (safe or "default")[: 63 - 1 -len(digest)]
    return f"{prefix}_{digest}"


def add_chunks(chunks: list[Chunk], embeddings: list[list[float]]):
    if not chunks:
        return
    client = get_chroma_client()
    col_name = _collection_name(chunks[0].source_path)
    now_iso = datetime.now(timezone.utc()).isoformat()
    collection = client.get_or_create_collection(
        name=col_name,
        metadata={"hnsw:space": "cosine", "indexed_at": now_iso},
    )

    ids, docs, metas, embeds = [], [], [], []
    for chunk, emb in zip(chunks, embeddings):
        chunk_id = str(uuid.uuid4())
        ids.append(chunk_id)
        docs.append(chunk.text)
        metas.append({
            "source_type": chunk.source_type,
            "source_path": chunk.source_path,
            "page_number": chunk.page_number or 0,
            "article_title": chunk.article_title or "",
            "article_url": chunk.article_url or "",
            "chunk_index": chunk.chunk_index,
        })
        embeds.append(emb)

    collection.add(ids=ids, documents=docs, metadatas=metas, embeddings=embeds)


def search(query_embedding: list[float], top_k: int = 5) -> SearchResult:
    client = get_chroma_client()
    collections = client.list_collections()
    if not collections:
        return SearchResult(chunks=[])

    all_chunks: list[StoredChunk] = []

    for col_info in collections:
        col = client.get_collection(col_info.name)
        try:
            results = col.query(
                query_embeddings=[query_embedding],
                n_results=min(top_k, col.count()),
                include=["documents", "metadatas", "distances"],
            )
        except Exception:
            continue

        docs = results.get("documents", [[]])[0]
        metas = results.get("metadatas", [[]])[0]
        dists = results.get("distances", [[]])[0]
        ids = results.get("ids", [[]])[0]

        for doc_id, doc, meta, dist in zip(ids, docs, metas, dists):
            all_chunks.append(StoredChunk(
                id=doc_id,
                text=doc,
                source_type=meta.get("source_type", ""),
                source_path=meta.get("source_path", ""),
                page_number=meta.get("page_number") or None,
                article_title=meta.get("article_title") or None,
                article_url=meta.get("article_url") or None,
                score=1.0 - float(dist),
            ))

    all_chunks.sort(key=lambda c: c.score, reverse=True)
    return SearchResult(chunks=all_chunks[:top_k])


def delete_collection_by_name(collection_name: str):
    client = get_chroma_client()
    try:
        client.delete_collection(collection_name)
    except Exception:
        pass


def delete_collection(source_path: str):
    delete_collection_by_name(_collection_name(source_path))


def list_collections_info() -> list[dict]:
    client = get_chroma_client()
    result = []
    for col_info in client.list_collections():
        col = client.get_collection(col_info.name)
        count = col.count()
        sample = col.peek(limit=1)
        source_path = ""
        source_type = ""
        size_bytes = 0
        if sample and sample.get("metadatas"):
            m = sample["metadatas"][0]
            source_path = m.get("source_path", "")
            source_type = m.get("source_type", "")
            if source_path:
                try:
                    size_bytes = Path(source_path).stat().st_size
                except Exception:
                    pass
        result.append({
            "id": col_info.name,
            "name": Path(source_path).name if source_path else col_info.name,
            "source_type": source_type,
            "file_path": source_path,
            "chunk_count": count,
            "size_bytes": size_bytes,
            "indexed_at": col_info.metadata.get("indexed_at", "") if col_info.metadata else "",
        })
    return result
