from pathlib import Path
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
        batch_embeddings = []
        batch_size = 500

        for raw_chunk in processor.iter_chunks():
            sub_chunks = split_chunk(raw_chunk, settings.chunk_size, settings.chunk_overlap)
            for sc in sub_chunks:
                emb = embedder.embed_one(sc.text)
                batch_chunks.append(sc)
                batch_embeddings.append(emb)

            processed += 1
            if len(batch_chunks) >= batch_size:
                vector_store.add_chunks(batch_chunks, batch_embeddings)
                batch_chunks = []
                batch_embeddings = []

            pct = (processed / total * 100) if total > 0 else 0
            job_store.update_job(
                job_id,
                progress_pct=min(pct, 99),
                message=f"Processing entry {processed}/{total}",
            )

        if batch_chunks:
            vector_store.add_chunks(batch_chunks, batch_embeddings)

        job_store.update_job(
            job_id,
            status="done",
            progress_pct=100,
            message=f"Indexed {processed} entries",
        )

    except Exception as e:
        job_store.update_job(job_id, status="error", message="Failed", error=str(e))
