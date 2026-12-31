from app.ingest import job_store
from app.ingest.chunker import split_chunk
from app.vector_store import store as vector_store
from app.config import settings


def run_ingest(job_id: str):
    job = job_store.get_job(job_id)
    if not job:
        return

    job_store.update_job(job_id, status="running", message="Initializing...")

    try:
        from app.embeddings.embedder import get_embedder
        embedder = get_embedder()

        file_path = job.file_path
        source_type = job.source_type

        if source_type == "pdf":
            from app.processors.pdf_processor import PdfProcessor
            processor = PdfProcessor(file_path)
        else:
            from app.processors.zim_processor import ZimProcessor
            processor = ZimProcessor(file_path)

        total = processor.entry_count()
        processed = 0
        batch_chunks = []
        batch_texts = []
        batch_size = 500

        def _flush_batch() -> None:
            if not batch_chunks:
                return
            embeddings = embedder.embed_batch(batch_texts)  # or your embedder's batch method
            vector_store.add_chunks(batch_chunks, embeddings)
            batch_chunks.clear()
            batch_texts.clear()

        for raw_chunk in processor.iter_chunks():
            sub_chunks = split_chunk(raw_chunk, settings.chunk_size, settings.chunk_overlap)
            for sc in sub_chunks:
                # collect batch chunks and text per chunk for embedding
                batch_chunks.append(sc)
                batch_texts.append(sc.text)


            processed += 1
            if len(batch_chunks) >= batch_size:
                _flush_batch()

            pct = (processed / total * 100) if total > 0 else 0
            job_store.update_job(
                job_id,
                progress_pct=min(pct, 99),
                message=f"Processing entry {processed}/{total}",
            )

        _flush_batch()

        job_store.update_job(
            job_id,
            status="done",
            progress_pct=100,
            message=f"Indexed {processed} entries",
        )

    except Exception as e:
        job_store.update_job(job_id, status="error", message="Failed", error=str(e))
