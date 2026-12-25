from __future__ import annotations

import warnings
from pathlib import Path
from threading import Lock
from typing import Any

import joblib

from app.config import settings


class ModelLoader:
    """Lazy singleton model loader to avoid reloading on each request."""

    _model: Any | None = None
    _lock = Lock()

    @classmethod
    def load(cls) -> Any:
        if cls._model is not None:
            return cls._model

        with cls._lock:
            if cls._model is not None:
                return cls._model

            model_path = Path(settings.model_path)
            if not model_path.is_absolute():
                model_path = Path(__file__).resolve().parents[2] / model_path

            if not model_path.exists():
                fallback = Path(__file__).resolve().parents[2] / "weldtracker_model_pec.joblib"
                if fallback.exists():
                    model_path = fallback
                else:
                    raise FileNotFoundError(f"Model file not found: {model_path}")

            with warnings.catch_warnings():
                # Model was pickled with scikit-learn 1.6.1; current version still loads it.
                warnings.simplefilter("ignore")
                cls._model = joblib.load(model_path)
            return cls._model

    @classmethod
    def warmup(cls) -> None:
        cls.load()
