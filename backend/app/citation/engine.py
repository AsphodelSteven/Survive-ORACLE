from app.vector_store.schemas import StoredChunk


def build_citations(chunks: list[StoredChunk]) -> list[dict]:
    citations = []
    for i, chunk in enumerate(chunks, 1):
        excerpt = chunk.text[:120].replace("\n", " ").strip()
        if len(chunk.text) > 120:
            excerpt += "..."
        citations.append({
            "label": f"[{i}]",
            "source_type": chunk.source_type,
            "file_path": chunk.source_path,
            "page_number": chunk.page_number,
            "article_title": chunk.article_title,
            "excerpt": excerpt,
        })
    return citations
