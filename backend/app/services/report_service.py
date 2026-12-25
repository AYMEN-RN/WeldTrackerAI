from __future__ import annotations

from pathlib import Path

from app.models.schemas import GenerateReportRequest
from app.modules.Record_generator import generate_aws_ai_weld_record


class ReportService:
    def generate_report(self, payload: GenerateReportRequest) -> Path:
        report_file = generate_aws_ai_weld_record(
            welder_id=payload.welder_id,
            wps_no=payload.wps_no,
            courant=payload.courant,
            tension=payload.tension,
            vitesse=payload.vitesse,
            temp=payload.temp,
            prediction_ia=payload.prediction_ia,
            qualification=payload.qualification,
        )
        # Record_generator always writes under <backend>/reports, independently of cwd.
        backend_dir = Path(__file__).resolve().parents[2]
        output_path = backend_dir / "reports" / report_file
        if not output_path.exists():
            raise FileNotFoundError(f"Expected report file not found: {output_path}")
        return output_path
