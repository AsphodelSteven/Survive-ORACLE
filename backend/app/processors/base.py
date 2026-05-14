from abc import ABC, abstractmethod
from pathlib import Path
from typing import Generator
from app.vector_store.schemas import Chunk


class BaseProcessor(ABC):
    def __init__(self, file_path: str):
        self.file_path = file_path
        self.path = Path(file_path)

    @abstractmethod
    def iter_chunks(self) -> Generator[Chunk, None, None]:
        pass

    @abstractmethod
    def entry_count(self) -> int:
        pass
