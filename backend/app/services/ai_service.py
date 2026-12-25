from __future__ import annotations

import warnings

from app.models.schemas import PredictRequest, PredictResponse
from app.services.system_config_service import system_config_service
from app.utils.model_loader import ModelLoader


class AIService:
    @staticmethod
    def _is_out_of_bounds(current: float, voltage: float, speed: float, temperature: float) -> bool:
        cfg = system_config_service.get_config()
        return (
            current < cfg.current.min
            or current > cfg.current.max
            or voltage < cfg.voltage.min
            or voltage > cfg.voltage.max
            or speed < cfg.speed.min
            or speed > cfg.speed.max
            or temperature < cfg.temperature.min
            or temperature > cfg.temperature.max
        )

    @staticmethod
    def _compute_heat_input(current: float, voltage: float, speed: float) -> float:
        safe_speed = max(speed, 0.01)
        return (voltage * current * 60) / (safe_speed * 1000)

    @staticmethod
    def _predict_core(current: float, voltage: float, speed: float, temperature: float) -> tuple[int, str]:
        model = ModelLoader.load()
        features = [[current, voltage, speed, temperature]]
        expected = getattr(model, "n_features_in_", 4)
        if expected == 5:
            # Model was trained with heat input as the 5th feature.
            heat_input = AIService._compute_heat_input(
                current=current,
                voltage=voltage,
                speed=speed,
            )
            features[0].append(heat_input)
        with warnings.catch_warnings():
            # Raw feature matrix is intentional; suppress sklearn feature-name warning.
            warnings.simplefilter("ignore")
            prediction = int(model.predict(features)[0])
        status = "PASS" if prediction == 0 else "FAIL"
        return prediction, status

    @staticmethod
    def _derived_status_flag(payload: PredictRequest) -> int:
        out_of_bounds = AIService._is_out_of_bounds(
            current=payload.current,
            voltage=payload.voltage,
            speed=payload.speed,
            temperature=payload.temperature,
        )
        return 1 if out_of_bounds else 0

    def predict_quality(self, payload: PredictRequest) -> PredictResponse:
        prediction, status = self._predict_core(
            current=payload.current,
            voltage=payload.voltage,
            speed=payload.speed,
            temperature=payload.temperature,
        )
        return PredictResponse(prediction=prediction, status=status)

    def predict_weld_quality(
        self,
        current: float,
        voltage: float,
        speed: float,
        temperature: float,
    ) -> tuple[int, str]:
        """Compatibility helper for /api/weld/tick flow."""
        return self._predict_core(current=current, voltage=voltage, speed=speed, temperature=temperature)
