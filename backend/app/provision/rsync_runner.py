import asyncio
import re
import uuid
import threading
from typing import Optional
from dataclasses import dataclass


@dataclass
class CloneJob:
    job_id: str
    source_path: str
    target_path: str
    status: str = "running"
    progress_pct: float = 0.0
    bytes_transferred: int = 0
    bytes_total: int = 0
    message: str = ""


_jobs: dict[str, CloneJob] = {}
_lock = threading.Lock()


def create_clone_job(source_path: str, target_path: str) -> CloneJob:
    job_id = str(uuid.uuid4())
    job = CloneJob(job_id=job_id, source_path=source_path, target_path=target_path)
    with _lock:
        _jobs[job_id] = job
    return job


def get_clone_job(job_id: str) -> Optional[CloneJob]:
    with _lock:
        return _jobs.get(job_id)


def _update_job(job_id: str, **kwargs):
    with _lock:
        job = _jobs.get(job_id)
        if job:
            for k, v in kwargs.items():
                setattr(job, k, v)


BYTES_PATTERN = re.compile(r"([\d,]+)\s+(\d+)%\s+([\d.]+\w+/s)")


def _parse_rsync_line(line: str) -> Optional[tuple[int, float]]:
    m = BYTES_PATTERN.search(line)
    if m:
        bytes_done = int(m.group(1).replace(",", ""))
        pct = float(m.group(2))
        return bytes_done, pct
    return None


def run_clone_job(job_id: str):
    job = get_clone_job(job_id)
    if not job:
        return

    async def _run():
        try:
            proc = await asyncio.create_subprocess_exec(
                "rsync", "--progress", "-av", job.source_path, job.target_path,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )
            async for line_bytes in proc.stdout:
                line = line_bytes.decode("utf-8", errors="replace").strip()
                parsed = _parse_rsync_line(line)
                if parsed:
                    bytes_done, pct = parsed
                    _update_job(job_id, bytes_transferred=bytes_done, progress_pct=pct, message=line[:80])
                elif line:
                    _update_job(job_id, message=line[:80])

            await proc.wait()
            if proc.returncode == 0:
                _update_job(job_id, status="done", progress_pct=100, message="Transfer complete")
            else:
                err = await proc.stderr.read()
                _update_job(job_id, status="error", message=err.decode("utf-8", errors="replace")[:120])
        except FileNotFoundError:
            import shutil
            try:
                src = job.source_path
                dst = job.target_path
                total = asyncio.get_event_loop().run_in_executor(None, lambda: __import__('os').path.getsize(src))
                _update_job(job_id, message="rsync not found, falling back to file copy...")
                import shutil as _shutil
                _shutil.copy2(src, dst)
                _update_job(job_id, status="done", progress_pct=100, message="Copy complete (no rsync)")
            except Exception as e:
                _update_job(job_id, status="error", message=str(e))
        except Exception as e:
            _update_job(job_id, status="error", message=str(e))

    asyncio.run(_run())


def start_clone_job(job_id: str):
    t = threading.Thread(target=run_clone_job, args=(job_id,), daemon=True)
    t.start()
