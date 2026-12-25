from __future__ import annotations

import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.config import settings
from app.models.schemas import SensorDataResponse
from app.services.sensor_service import SensorService

router = APIRouter(tags=["sensors"])
sensor_service = SensorService()


@router.get("/api/sensors", response_model=SensorDataResponse)
async def get_sensors() -> SensorDataResponse:
    return sensor_service.read_sensor_data()


@router.websocket("/ws/sensors")
async def websocket_sensors(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        while True:
            payload = sensor_service.read_sensor_data()
            await websocket.send_json(payload.model_dump())
            await asyncio.sleep(settings.websocket_interval_seconds)
    except WebSocketDisconnect:
        return
