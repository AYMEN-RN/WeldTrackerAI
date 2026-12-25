from __future__ import annotations

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "WeldTracker AI API"
    app_version: str = "1.0.0"
    cors_origins: str = Field(default="http://localhost:5173,http://127.0.0.1:5173")
    model_path: str = "app/models_ai/weldtracker_model_pec.joblib"
    report_output_dir: str = "reports"
    websocket_interval_seconds: float = 2.0

    @property
    def cors_origins_list(self) -> list[str]:
        return [x.strip() for x in self.cors_origins.split(",") if x.strip()]


settings = Settings()
