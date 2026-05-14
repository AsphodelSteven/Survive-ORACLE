from enum import Enum
from typing import Optional


class PowerMode(str, Enum):
    GPU = "GPU"
    CPU = "CPU"


class PowerStatus(str, Enum):
    AC_POWER = "AC_POWER"
    BATTERY = "BATTERY"


class PowerManager:
    def __init__(self, default_mode: str = "GPU"):
        self._mode = PowerMode(default_mode)
        self._nvml_available = False
        self._try_init_nvml()

    def _try_init_nvml(self):
        try:
            import pynvml
            pynvml.nvmlInit()
            self._nvml_available = True
        except Exception:
            self._nvml_available = False

    @property
    def mode(self) -> PowerMode:
        return self._mode

    def set_mode(self, mode: PowerMode):
        self._mode = mode

    def get_vram_info(self) -> tuple[int, int]:
        if not self._nvml_available:
            return 0, 8192
        try:
            import pynvml
            handle = pynvml.nvmlDeviceGetHandleByIndex(0)
            info = pynvml.nvmlDeviceGetMemoryInfo(handle)
            return info.used // (1024 * 1024), info.total // (1024 * 1024)
        except Exception:
            return 0, 8192

    def get_power_status(self) -> PowerStatus:
        return PowerStatus.AC_POWER

    def to_dict(self) -> dict:
        used, total = self.get_vram_info()
        return {
            "mode": self._mode.value,
            "status": self.get_power_status().value,
            "vram_used_mb": used,
            "vram_total_mb": total,
        }


_power_manager: Optional[PowerManager] = None


def get_power_manager() -> PowerManager:
    global _power_manager
    if _power_manager is None:
        from app.config import settings
        _power_manager = PowerManager(settings.default_power_mode)
    return _power_manager
