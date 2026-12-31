from app.vector_store.schemas import StoredChunk

SYSTEM_PROMPT = """You are ORACLE, an expert knowledge retrieval system for an offline server.
Answer questions accurately and concisely using ONLY the provided context.
If the context does not contain the answer, state clearly that the information is not in the indexed documents.
Do not fabricate information. Be direct and technical."""

def build_prompt(query: str, chunks: list[StoredChunk], skill_level: str = "intermediate") -> tuple[str, str]:
    if not chunks:
        context = "No relevant documents found in the index."
    else:
        context_parts = []
        for i, chunk in enumerate(chunks, 1):
            if chunk.source_type == "pdf":
                header = f"[{i}] FILE: {chunk.source_path} | PAGE: {chunk.page_number}"
            else:
                header = f"[{i}] ZIM: {chunk.source_path} | ARTICLE: {chunk.article_title}"
            context_parts.append(f"{header}\n{chunk.text[:800]}")
        context = "\n\n---\n\n".join(context_parts)

    prompt = f"""CONTEXT:
{context}

QUESTION:
{query}

ANSWER:"""

    return SYSTEM_PROMPT, prompt
