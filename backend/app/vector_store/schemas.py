from dataclasses import dataclass, field
from typing import Optional


@dataclass
class Chunk:
    text: str
    source_type: str
    source_path: str
    page_number: Optional[int] = None
    article_title: Optional[str] = None
    article_url: Optional[str] = None
    chunk_index: int = 0


@dataclass
class StoredChunk:
    id: str
    text: str
    source_type: str
    source_path: str
    page_number: Optional[int] = None
    article_title: Optional[str] = None
    article_url: Optional[str] = None
    score: float = 0.0


@dataclass
class SearchResult:
    chunks: list[StoredChunk] = field(default_factory=list)
