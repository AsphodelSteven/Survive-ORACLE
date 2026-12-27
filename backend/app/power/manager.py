import ctypes
import os
import threading
from enum import Enum
from typing import Optional


class PowerMode(str, Enum):
    GPU = "GPU"
    CPU = "CPU"


class PowerStatus(str, Enum):
    AC_POWER = "AC_POWER"
    BATTERY = "BATTERY"


class _SystemPowerStatus(ctypes.Structure):
    _fields_ = [
        ("ACLineStatus", ctypes.c_byte),
        ("BatteryFlag", ctypes.c_byte),
        ("BatteryLifePercent", ctypes.c_byte),
        ("SystemStatusFlag", ctypes.c_byte),
        ("BatteryLifeTime", ctypes.c_ulong),
        ("BatteryFullLifeTime", ctypes.c_ulong),
    ]


class PowerManager:
    def __init__(self, default_mode: str = "GPU"):
        self._lock = threading.Lock()
        self._mode = PowerMode(default_mode.upper())
        self._nvml_available = False
        self._nvml = None
        self._try_init_nvml()

    def _try_init_nvml(self):
        try:
            import pynvml
            pynvml.nvmlInit()
            self._nvml = pynvml
            self._nvml_available = True
        except Exception:
            self._nvml = None
            self._nvml_available = False

    @property
    def mode(self) -> PowerMode:
        with self._lock:
            return self._mode

    def set_mode(self, mode: PowerMode):
        with self._lock:
            self._mode = mode

    def get_vram_info(self) -> tuple[int, int]:
        with self._lock:
            if not self._nvml_available or self._nvml is None:
                return 0, 8192
            try:
                handle = self._nvml.nvmlDeviceGetHandleByIndex(0)
                info = self._nvml.nvmlDeviceGetMemoryInfo(handle)
                return info.used // (1024 * 1024), info.total // (1024 * 1024)
            except Exception:
                return 0, 8192

    def get_power_status(self) -> PowerStatus:
        if os.name == "nt":
            status = _SystemPowerStatus()
            if ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(status)):
                if status.ACLineStatus == 0:
                    return PowerStatus.BATTERY
                if status.ACLineStatus == 1:
                    return PowerStatus.AC_POWER

        supply_root = "/sys/class/power_supply"
        if os.path.isdir(supply_root):
            for entry in os.listdir(supply_root):
                type_path = os.path.join(supply_root, entry, "type")
                online_path = os.path.join(supply_root, entry, "online")
                try:
                    with open(type_path, "r", encoding="utf-8") as f:
                        supply_type = f.read().strip()
                    if supply_type == "Mains" and os.path.isfile(online_path):
                        with open(online_path, "r", encoding="utf-8") as f:
                            if f.read().strip() == "0":
                                return PowerStatus.BATTERY
                except OSError:
                    continue

        return PowerStatus.AC_POWER

    def to_dict(self) -> dict:
        used, total = self.get_vram_info()
        return {
            "mode": self.mode.value,
            "status": self.get_power_status().value,
            "vram_used_mb": used,
            "vram_total_mb": total,
        }


_power_manager: Optional[PowerManager] = None
_manager_lock = threading.Lock()


def get_power_manager() -> PowerManager:
    global _power_manager
    if _power_manager is None:
        with _manager_lock:
            if _power_manager is None:
                from app.config import settings
                _power_manager = PowerManager(settings.default_power_mode)
    return _power_manager
