from __future__ import annotations

import time

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.models.schemas import (
    GenerateReportRequest,
    WeldAnomaly,
    WeldPoint,
    WeldRecordPdfRequest,
    WeldTickCompatResponse,
    WeldTickRequest,
    WeldTickResponse,
)
from app.services.ai_service import AIService
from app.services.report_service import ReportService
from app.services.sensor_service import SensorService
from app.services.system_config_service import system_config_service

router = APIRouter(prefix="/api/weld", tags=["weld"])
sensor_service = SensorService()
ai_service = AIService()
report_service = ReportService()


def _compute_metric_status(value: float, low: float, high: float) -> str:
    if low <= value <= high:
        return "normal"
    margin = (high - low) * 0.1
    if (low - margin) <= value <= (high + margin):
        return "warning"
    return "critical"


def _severity_from_message(message: str) -> str:
    if "Heat Input limit exceeded" in message or "above maximum" in message:
        return "critical"
    return "warning"


@router.post("/tick", response_model=WeldTickCompatResponse)
async def weld_tick(payload: WeldTickRequest) -> WeldTickCompatResponse:
    try:
        snapshot = sensor_service.read_tick_snapshot()
        config = system_config_service.get_config()
        prediction, quality = ai_service.predict_weld_quality(
            current=snapshot["current"],
            voltage=snapshot["voltage"],
            speed=snapshot["speed"],
            temperature=snapshot["temperature"],
        )
        now_ms = int(time.time() * 1000)
        point = WeldPoint(
            timestamp=now_ms,
            voltage=snapshot["voltage"],
            current=snapshot["current"],
            speed=snapshot["speed"],
            temperature=snapshot["temperature"],
        )
        full_history = (list(payload.history) + [point])[-80:]

        new_anomalies: list[WeldAnomaly] = []
        for alert in snapshot["alerts"]:
            anomaly_type = "Heat Input" if "Heat Input" in alert else "Sensor"
            new_anomalies.append(
                WeldAnomaly(
                    timestamp=now_ms,
                    type=anomaly_type,
                    severity=_severity_from_message(alert),
                    message=alert,
                )
            )

        voltage_status = _compute_metric_status(
            snapshot["voltage"],
            config.voltage.min,
            config.voltage.max,
        )
        current_status = _compute_metric_status(
            snapshot["current"],
            config.current.min,
            config.current.max,
        )
        speed_status = _compute_metric_status(
            snapshot["speed"],
            config.speed.min,
            config.speed.max,
        )
        temperature_status = _compute_metric_status(
            snapshot["temperature"],
            config.temperature.min,
            config.temperature.max,
        )

        quality_score = 95 if (quality == "PASS" and snapshot["qualification"]) else 45
        quality_source = "ml" if quality == "PASS" else "rules"

        return WeldTickCompatResponse(
            history=full_history,
            new_anomalies=new_anomalies,
            quality_score=quality_score,
            quality_source=quality_source,
            wps={
                "voltage": config.voltage.model_dump(),
                "current": config.current.model_dump(),
                "speed": config.speed.model_dump(),
                "temperature": config.temperature.model_dump(),
            },
            status={
                "voltage": voltage_status,
                "current": current_status,
                "speed": speed_status,
                "temperature": temperature_status,
            },
            metrics={
                "heat_input": snapshot["heat_input"],
                "heat_input_average": snapshot["heat_input_average"],
                "heat_input_limit": snapshot["heat_input_limit"],
                "qualification": snapshot["qualification"],
                "alerts": snapshot["alerts"],
            },
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to process weld tick: {exc}") from exc


@router.post("/record-pdf")
async def weld_record_pdf(payload: WeldRecordPdfRequest) -> FileResponse:
    """Generate the AWS weld record PDF from the latest telemetry point."""
    try:
        if payload.history:
            point = payload.history[-1]
            courant, tension, vitesse, temp = (
                point.current,
                point.voltage,
                point.speed,
                point.temperature,
            )
        else:
            snapshot = sensor_service.read_tick_snapshot()
            courant = snapshot["current"]
            tension = snapshot["voltage"]
            vitesse = snapshot["speed"]
            temp = snapshot["temperature"]

        passed = payload.quality_score >= payload.pass_quality_threshold
        report_path = report_service.generate_report(
            GenerateReportRequest(
                welder_id=payload.welder_id,
                wps_no=payload.wps_no,
                courant=courant,
                tension=tension,
                vitesse=vitesse,
                temp=temp,
                prediction_ia=0 if passed else 1,
                qualification=passed,
            )
        )
        return FileResponse(
            path=report_path,
            media_type="application/pdf",
            filename=report_path.name,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Report generation failed: {exc}") from exc


@router.post("/tick-simple", response_model=WeldTickResponse)
async def weld_tick_simple() -> WeldTickResponse:
    """Simple endpoint that matches the minimal sensor/prediction response format."""
    try:
        snapshot = sensor_service.read_tick_snapshot()
        prediction, quality = ai_service.predict_weld_quality(
            current=snapshot["current"],
            voltage=snapshot["voltage"],
            speed=snapshot["speed"],
            temperature=snapshot["temperature"],
        )
        return WeldTickResponse(
            current=snapshot["current"],
            voltage=snapshot["voltage"],
            speed=snapshot["speed"],
            temperature=snapshot["temperature"],
            sensor_status=snapshot["sensor_status"],
            ai_prediction=prediction,
            weld_quality=quality,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to process weld tick simple: {exc}") from exc
