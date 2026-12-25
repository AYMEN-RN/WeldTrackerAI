from __future__ import annotations

from threading import Lock

from app.models.schemas import WeldSystemConfiguration, WeldSystemConfigurationUpdate


class SystemConfigService:
    def __init__(self) -> None:
        self._lock = Lock()
        self._config = WeldSystemConfiguration(
            voltage={"min": 13.0, "max": 16.0, "unit": "V"},
            current={"min": 85.0, "max": 90.0, "unit": "A"},
            speed={"min": 55.0, "max": 60.0, "unit": "mm/min"},
            temperature={"min": 10.0, "max": 250.0, "unit": "C"},
        )

    def get_config(self) -> WeldSystemConfiguration:
        with self._lock:
            return self._config.model_copy(deep=True)

    def update_config(self, payload: WeldSystemConfigurationUpdate) -> WeldSystemConfiguration:
        self._validate_bounds(payload)
        with self._lock:
            self._config = WeldSystemConfiguration.model_validate(payload.model_dump())
            return self._config.model_copy(deep=True)

    @staticmethod
    def _validate_bounds(payload: WeldSystemConfigurationUpdate) -> None:
        checks = (
            ("voltage", payload.voltage.min, payload.voltage.max),
            ("current", payload.current.min, payload.current.max),
            ("speed", payload.speed.min, payload.speed.max),
            ("temperature", payload.temperature.min, payload.temperature.max),
        )
        for label, low, high in checks:
            if low >= high:
                raise ValueError(f"{label}: min must be lower than max")


system_config_service = SystemConfigService()
