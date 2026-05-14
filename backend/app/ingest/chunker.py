from app.vector_store.schemas import Chunk


def split_chunk(chunk: Chunk, chunk_size: int, chunk_overlap: int) -> list[Chunk]:
    text = chunk.text
    if len(text) <= chunk_size:
        return [chunk]

    parts = []
    start = 0
    idx = 0
    while start < len(text):
        end = start + chunk_size
        part_text = text[start:end]
        parts.append(Chunk(
            text=part_text,
            source_type=chunk.source_type,
            source_path=chunk.source_path,
            page_number=chunk.page_number,
            article_title=chunk.article_title,
            article_url=chunk.article_url,
            chunk_index=idx,
        ))
        idx += 1
        start = end - chunk_overlap
    return parts


def split_chunks(chunks: list[Chunk], chunk_size: int, chunk_overlap: int) -> list[Chunk]:
    result = []
    for chunk in chunks:
        result.extend(split_chunk(chunk, chunk_size, chunk_overlap))
    return result
