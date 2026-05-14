from pathlib import Path
from app.config import settings
from app.vector_store import store as vector_store


def _get_zim_metadata(file_path: Path) -> dict:
    try:
        import libzim
        archive = libzim.Archive(str(file_path))
        title = None
        language = None
        try:
            title_entry = archive.get_metadata("Title")
            title = bytes(title_entry).decode("utf-8", errors="replace").strip()
        except Exception:
            pass
        try:
            lang_entry = archive.get_metadata("Language")
            language = bytes(lang_entry).decode("utf-8", errors="replace").strip()
        except Exception:
            pass
        return {"title": title, "language": language}
    except Exception:
        return {"title": None, "language": None}


def scan_zim_files() -> list[dict]:
    zim_dir = settings.zim_dir
    if not zim_dir.exists():
        return []

    indexed_paths = {info["file_path"] for info in vector_store.list_collections_info()}

    result = []
    for f in sorted(zim_dir.glob("*.zim")):
        meta = _get_zim_metadata(f)
        result.append({
            "file_name": f.name,
            "file_path": str(f),
            "size_bytes": f.stat().st_size,
            "language": meta["language"],
            "title": meta["title"],
            "is_indexed": str(f) in indexed_paths,
        })
    return result


def detect_removable_devices() -> list[dict]:
    import platform
    import shutil
    devices = []

    if platform.system() == "Linux":
        for mount_path in ["/mnt", "/media", "/run/media"]:
            p = Path(mount_path)
            if not p.exists():
                continue
            for child in p.iterdir():
                if child.is_dir() and child.stat().st_size == 0:
                    continue
                try:
                    usage = shutil.disk_usage(child)
                    devices.append({
                        "path": str(child),
                        "label": child.name,
                        "available_bytes": usage.free,
                    })
                except Exception:
                    continue

    elif platform.system() == "Darwin":
        volumes = Path("/Volumes")
        if volumes.exists():
            for v in volumes.iterdir():
                if v.name == "Macintosh HD":
                    continue
                try:
                    usage = shutil.disk_usage(v)
                    devices.append({
                        "path": str(v),
                        "label": v.name,
                        "available_bytes": usage.free,
                    })
                except Exception:
                    continue

    return devices
