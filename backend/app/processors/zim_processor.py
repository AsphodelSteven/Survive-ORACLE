from typing import Generator
from app.processors.base import BaseProcessor
from app.vector_store.schemas import Chunk
import libzim
from bs4 import BeautifulSoup
import logging
import threading

logger = logging.getLogger(__name__)
_ARCHIVE_CACHE: dict[str, libzim.Archive] = {}
_ARCHIVE_LOCK = threading.Lock()

def _strip_html(html_bytes: bytes) -> str:
    try:
        soup = BeautifulSoup(html_bytes.decode("utf-8", errors="replace"), "lxml")
        for tag in soup(["script", "style", "nav", "header", "footer"]):
            tag.decompose()
        return soup.get_text(separator=" ", strip=True)
    except Exception:
        return html_bytes.decode("utf-8", errors="replace")


# archive cache helper function
def _get_archive(file_path: str) -> libzim.Archive:
    with _ARCHIVE_LOCK:
        archive = _ARCHIVE_CACHE.get(file_path)
        if archive is None:
            archive = libzim.Archive(file_path)
            _ARCHIVE_CACHE[file_path] = archive
    return archive


def _is_html_mime(item: libzim.Item) -> bool:
    raw = getattr(item, "content_type", b"")
    mime = raw.decode("utf-8", errors="ignore") if isinstance(raw, bytes) else str(raw)
    return mime.lower().startswith("text/html")


class ZimProcessor(BaseProcessor):
    def entry_count(self) -> int:
        archive = _get_archive(self.file_path)
        return archive.entry_count

def iter_chunks(self) -> Generator[Chunk, None, None]:
        archive = _get_archive(self.file_path)
        skipped = 0
        for i in range(archive.entry_count):
            if i % 1000 == 0:
                logger.info("Processing entry %d/%d", i, archive.entry_count)
            try:
                entry = archive[i]
                if entry.is_redirect:
                    continue
                item = entry.get_item()
                if not _is_html_mime(item):
                    continue
                content = bytes(item.content)
                text = (
                    _strip_html(content)
                    if b"<" in content[:100]
                    else content.decode("utf-8", errors="replace")
                )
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
                skipped += 1
                continue

        if skipped:
            logger.warning(
                "Skipped %d entries while reading %s", skipped, self.file_path
            )