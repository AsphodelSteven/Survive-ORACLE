import threading
from typing import Optional
from dataclasses import dataclass, field

# TODO (Jan term): persist job state to SQLite/JSON so restarts don't wipe in-flight or completed ingest history.

@dataclass
class IngestJob:
    job_id: str
    file_path: str
    file_name: str
    source_type: str
    status: str = "pending"
    progress_pct: float = 0.0
    message: str = ""
    error: Optional[str] = None


_jobs: dict[str, IngestJob] = {}
_lock = threading.Lock()


def create_job(job_id: str, file_path: str, file_name: str, source_type: str) -> IngestJob:
    job = IngestJob(job_id=job_id, file_path=file_path, file_name=file_name, source_type=source_type)
    with _lock:
        _jobs[job_id] = job
    return job


def update_job(job_id: str, **kwargs):
    with _lock:
        job = _jobs.get(job_id)
        if job:
            for k, v in kwargs.items():
                setattr(job, k, v)


def get_job(job_id: str) -> Optional[IngestJob]:
    with _lock:
        return _jobs.get(job_id)


def all_jobs() -> list[IngestJob]:
    with _lock:
        return list(_jobs.values())
