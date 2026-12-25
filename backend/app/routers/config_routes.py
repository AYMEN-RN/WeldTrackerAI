from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.models.schemas import WeldSystemConfiguration, WeldSystemConfigurationUpdate
from app.services.system_config_service import system_config_service

router = APIRouter(prefix="/api/system-config", tags=["system-config"])


@router.get("", response_model=WeldSystemConfiguration)
async def get_system_configuration() -> WeldSystemConfiguration:
    return system_config_service.get_config()


@router.put("", response_model=WeldSystemConfiguration)
async def update_system_configuration(payload: WeldSystemConfigurationUpdate) -> WeldSystemConfiguration:
    try:
        return system_config_service.update_config(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
