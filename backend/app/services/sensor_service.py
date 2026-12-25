from __future__ import annotations

from collections import deque
from typing import TypedDict

from app.models.schemas import SensorDataResponse
from app.modules.capteur import generer_capteurs
from app.services.system_config_service import system_config_service


class SensorSnapshot(TypedDict):
    current: float
    voltage: float
    speed: float
    temperature: float
    sensor_status: str
    heat_input: float
    heat_input_average: float
    heat_input_limit: float
    alerts: list[str]
    qualification: bool


class SensorService:
    def __init__(self) -> None:
        self._heat_input_window: deque[float] = deque(maxlen=3)

    @staticmethod
    def _compute_heat_input(voltage: float, current: float, speed: float) -> float:
        safe_speed = max(speed, 0.01)
        return (voltage * current * 60) / (safe_speed * 1000)

    @staticmethod
    def _build_range_alert(label: str, value: float, low: float, high: float, unit: str) -> str | None:
        if value < low:
            return f"{label} below minimum ({value:.2f}{unit} < {low:.2f}{unit})"
        if value > high:
            return f"{label} above maximum ({value:.2f}{unit} > {high:.2f}{unit})"
        return None

    def read_sensor_data(self) -> SensorDataResponse:
        courant, tension, vitesse, temperature, etat = generer_capteurs()
        config = system_config_service.get_config()

        heat_input = self._compute_heat_input(voltage=tension, current=courant, speed=vitesse)
        self._heat_input_window.append(heat_input)
        heat_input_average = sum(self._heat_input_window) / len(self._heat_input_window)

        heat_input_limit = self._compute_heat_input(
            voltage=config.voltage.max,
            current=config.current.max,
            speed=config.speed.min,
        )

        alerts: list[str] = []
        checks = (
            self._build_range_alert("Voltage", tension, config.voltage.min, config.voltage.max, config.voltage.unit),
            self._build_range_alert("Current", courant, config.current.min, config.current.max, config.current.unit),
            self._build_range_alert("Speed", vitesse, config.speed.min, config.speed.max, config.speed.unit),
            self._build_range_alert(
                "Temperature",
                temperature,
                config.temperature.min,
                config.temperature.max,
                config.temperature.unit,
            ),
        )
        alerts.extend([msg for msg in checks if msg])

        qualification = heat_input_average <= heat_input_limit
        if not qualification:
            alerts.append("Heat Input limit exceeded")

        sensor_state = "ANOMALY" if alerts else etat
        return SensorDataResponse(
            current=courant,
            voltage=tension,
            speed=vitesse,
            temperature=temperature,
            heat_input=round(heat_input, 4),
            heat_input_average=round(heat_input_average, 4),
            heat_input_limit=round(heat_input_limit, 4),
            alerts=alerts,
            qualification=qualification,
            status=sensor_state,
        )

    def read_tick_snapshot(self) -> SensorSnapshot:
        payload = self.read_sensor_data()
        return {
            "current": payload.current,
            "voltage": payload.voltage,
            "speed": payload.speed,
            "temperature": payload.temperature,
            "sensor_status": payload.status,
            "heat_input": payload.heat_input,
            "heat_input_average": payload.heat_input_average,
            "heat_input_limit": payload.heat_input_limit,
            "alerts": payload.alerts,
            "qualification": payload.qualification,
        }
