from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.provision.scanner import scan_zim_files, detect_removable_devices
from app.provision.rsync_runner import create_clone_job, get_clone_job, start_clone_job

router = APIRouter()


class CloneRequest(BaseModel):
    source_path: str
    target_path: str


@router.get("/provision/zim")
def list_zim_files():
    return scan_zim_files()


@router.get("/provision/devices")
def list_devices():
    return detect_removable_devices()


@router.post("/provision/clone")
def clone_to_external(req: CloneRequest):
    job = create_clone_job(req.source_path, req.target_path)
    start_clone_job(job.job_id)
    return {
        "job_id": job.job_id,
        "source_path": job.source_path,
        "target_path": job.target_path,
        "status": job.status,
        "progress_pct": job.progress_pct,
        "bytes_transferred": job.bytes_transferred,
        "bytes_total": job.bytes_total,
        "message": job.message,
    }


@router.get("/provision/clone/{job_id}")
def clone_status(job_id: str):
    job = get_clone_job(job_id)
    if not job:
        raise HTTPException(404, "Clone job not found")
    return {
        "job_id": job.job_id,
        "source_path": job.source_path,
        "target_path": job.target_path,
        "status": job.status,
        "progress_pct": job.progress_pct,
        "bytes_transferred": job.bytes_transferred,
        "bytes_total": job.bytes_total,
        "message": job.message,
    }
