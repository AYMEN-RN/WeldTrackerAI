from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.models.schemas import GenerateReportRequest
from app.services.report_service import ReportService

router = APIRouter(prefix="/api", tags=["report"])
report_service = ReportService()


@router.post("/generate-report")
async def generate_report(payload: GenerateReportRequest) -> FileResponse:
    try:
        report_path = report_service.generate_report(payload)
        return FileResponse(
            path=report_path,
            media_type="application/pdf",
            filename=report_path.name,
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Report generation failed: {exc}") from exc
