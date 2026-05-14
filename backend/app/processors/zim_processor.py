from typing import Generator
from app.processors.base import BaseProcessor
from app.vector_store.schemas import Chunk


def _strip_html(html_bytes: bytes) -> str:
    try:
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(html_bytes.decode("utf-8", errors="replace"), "lxml")
        for tag in soup(["script", "style", "nav", "header", "footer"]):
            tag.decompose()
        return soup.get_text(separator=" ", strip=True)
    except Exception:
        return html_bytes.decode("utf-8", errors="replace")


class ZimProcessor(BaseProcessor):
    def entry_count(self) -> int:
        import libzim
        archive = libzim.Archive(self.file_path)
        return archive.entry_count

    def iter_chunks(self) -> Generator[Chunk, None, None]:
        import libzim
        archive = libzim.Archive(self.file_path)
        for i in range(archive.entry_count):
            try:
                entry = archive[i]
                if entry.is_redirect:
                    continue
                item = entry.get_item()
                content = bytes(item.content)
                text = _strip_html(content) if b"<" in content[:100] else content.decode("utf-8", errors="replace")
                text = text.strip()
                if len(text) < 50:
                    continue
                yield Chunk(
                    text=text,
                    source_type="zim",
                    source_path=self.file_path,
                    page_number=None,
                    article_title=entry.title or entry.path,
                    article_url=entry.path,
                )
            except Exception:
                continue
