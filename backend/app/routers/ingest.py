import uuid
import threading
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from app.ingest.job_store import create_job, get_job
from app.ingest.pipeline import run_ingest
from app.config import settings
from concurrent.futures import ThreadPoolExecutor

_ingest_executor = ThreadPoolExecutor(max_workers=1)

router = APIRouter()

class PathIngestRequest(BaseModel):
    file_path: str
    source_type: str

def _detect_source_type(filename: str) -> str:
    if filename.lower().endswith(".zim"):
        return "zim"
    return "pdf"


def _start_job(file_path: str, file_name: str, source_type: str) -> dict:
    job_id = str(uuid.uuid4())
    job = create_job(job_id, file_path, file_name, source_type)
    t = threading.Thread(target=run_ingest, args=(job_id,), daemon=True)
    t.start()
    return {
        "job_id": job.job_id,
        "file_path": job.file_path,
        "file_name": job.file_name,
        "source_type": job.source_type,
        "status": job.status,
        "progress_pct": job.progress_pct,
        "message": job.message,
        "error": job.error,
    }

@router.post("/ingest/upload")
async def ingest_upload(file: UploadFile = File(...)):
    raw_name = file.filename or "upload"
    filename = Path(raw_name).name or "upload"
    source_type = _detect_source_type(filename)

    dest_dir = settings.pdf_dir if source_type == "pdf" else settings.zim_dir
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_path = dest_dir / filename

    with open(dest_path, "wb") as f:
        while chunk := await file.read(1024 * 1024):  # Read in 1MB chunks
            f.write(chunk)

    return _start_job(str(dest_path), filename, source_type)

def _start_job(file_path: str, file_name: str, source_type: str) -> dict:
    job_id = str(uuid.uuid4())
    job = create_job(job_id, file_path, file_name, source_type)
    _ingest_executor.submit(run_ingest, job_id)
    return _job_to_dict(job)


@router.post("/ingest/path")
def ingest_path(req: PathIngestRequest):
    p = Path(req.file_path)
    if not p.is_file():
        raise HTTPException(404, f"File not found: {req.file_path}")
    source_type = (
        req.source_type
        if req.source_type in ("pdf", "zim")
        else _detect_source_type(p.name)
    )
    return _start_job(str(p), p.name, source_type)

@router.get("/ingest/status/{job_id}")
def ingest_status(job_id: str):
    job = get_job(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return {
        "job_id": job.job_id,
        "file_path": job.file_path,
        "file_name": job.file_name,
        "source_type": job.source_type,
        "status": job.status,
        "progress_pct": job.progress_pct,
        "message": job.message,
        "error": job.error,
    }
