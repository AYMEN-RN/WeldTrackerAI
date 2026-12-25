from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers.config_routes import router as config_router
from app.routers.prediction_routes import router as prediction_router
from app.routers.report_routes import router as report_router
from app.routers.sensor_routes import router as sensor_router
from app.routers.weld_routes import router as weld_router
from app.utils.model_loader import ModelLoader


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Warm up model once at startup to reduce first prediction latency.
    ModelLoader.warmup()
    yield


app = FastAPI(title=settings.app_name, version=settings.app_version, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sensor_router)
app.include_router(prediction_router)
app.include_router(report_router)
app.include_router(weld_router)
app.include_router(config_router)


@app.get("/api/health")
@app.get("/health", include_in_schema=False)
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/", include_in_schema=False)
async def root() -> dict[str, str]:
    return {"service": settings.app_name, "docs": "/docs", "health": "/api/health"}


@app.get("/api")
async def api_root() -> dict[str, object]:
    return {
        "service": settings.app_name,
        "version": settings.app_version,
        "endpoints": {
            "sensors": "GET /api/sensors",
            "predict": "POST /api/predict",
            "generate_report": "POST /api/generate-report",
            "weld_tick": "POST /api/weld/tick",
            "system_config_get": "GET /api/system-config",
            "system_config_update": "PUT /api/system-config",
            "health": "GET /api/health",
            "ws_sensors": "WS /ws/sensors",
        },
    }
