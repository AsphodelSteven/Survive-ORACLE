from typing import Generator
import fitz
from app.processors.base import BaseProcessor
from app.vector_store.schemas import Chunk


class PdfProcessor(BaseProcessor):
    def entry_count(self) -> int:
        with fitz.open(self.file_path) as doc:
            return doc.page_count

    def iter_chunks(self) -> Generator[Chunk, None, None]:
        with fitz.open(self.file_path) as doc:
            for page_num in range(doc.page_count):
                page = doc[page_num]
                text = page.get_text("text").strip()
                if not text:
                    continue
                yield Chunk(
                    text=text,
                    source_type="pdf",
                    source_path=self.file_path,
                    page_number=page_num + 1,
                    article_title=None,
                    article_url=None,
                )
