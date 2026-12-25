from __future__ import annotations

import re
from datetime import datetime
from pathlib import Path

from fpdf import FPDF


def _latin1(text: str) -> str:
    """fpdf core fonts use latin-1; avoid crashing on unexpected characters."""
    return text.encode("latin-1", "replace").decode("latin-1")


def _safe_welder_id(value: str) -> str:
    return re.sub(r"[^\w.-]+", "_", value, flags=re.ASCII).strip("._")[:64] or "record"


def generate_aws_ai_weld_record(
    welder_id: str,
    wps_no: str,
    courant: float,
    tension: float,
    vitesse: float,
    temp: float,
    prediction_ia: int,
    qualification: bool = True,
) -> str:
    """Generate AWS-style weld qualification PDF and return file name."""
    output_dir = Path(__file__).resolve().parents[2] / "reports"
    output_dir.mkdir(parents=True, exist_ok=True)

    pdf = FPDF()
    pdf.add_page()

    safe_speed = max(float(vitesse), 0.001)

    pdf.set_font("Helvetica", "B", 14)
    pdf.cell(
        190,
        10,
        txt="AUTOMATED WELDER / WELDING QUALIFICATION TEST RECORD",
        border=1,
        new_x="LMARGIN",
        new_y="NEXT",
        align="C",
    )
    pdf.set_font("Helvetica", "I", 9)
    pdf.cell(
        190,
        6,
        txt="Adapted from AWS D1.4/D1.4M Annex A for WeldTracker AI",
        border=1,
        new_x="LMARGIN",
        new_y="NEXT",
        align="C",
    )
    pdf.ln(5)

    pdf.set_font("Helvetica", "B", 10)
    pdf.cell(95, 8, txt=_latin1(f" Welder's Name & ID No.: {welder_id[:10]}"), border=1)
    pdf.cell(95, 8, txt=f" Date: {datetime.now().strftime('%Y-%m-%d')}", border=1, new_x="LMARGIN", new_y="NEXT")
    pdf.cell(95, 8, txt=_latin1(f" Welding Procedure Spec (WPS) No.: {wps_no}"), border=1)
    pdf.cell(95, 8, txt=" Process: GTAW", border=1, new_x="LMARGIN", new_y="NEXT")
    pdf.ln(5)

    pdf.set_fill_color(230, 230, 230)
    pdf.cell(190, 8, txt=" REAL-TIME IOT SENSOR TELEMETRY (AVERAGES)", border=1, new_x="LMARGIN", new_y="NEXT", fill=True)
    pdf.set_font("Helvetica", size=10)

    pdf.cell(47.5, 8, txt=f" Current: {courant:.1f} A", border=1)
    pdf.cell(47.5, 8, txt=f" Voltage: {tension:.1f} V", border=1)
    pdf.cell(47.5, 8, txt=f" Speed: {vitesse:.1f} mm/min", border=1)
    pdf.cell(47.5, 8, txt=f" Temp: {temp:.1f} C", border=1, new_x="LMARGIN", new_y="NEXT")
    heat_input = (tension * courant * 60) / (safe_speed * 1000)
    pdf.cell(190, 8, txt=f" Calculated Heat Input: {heat_input:.2f} kJ/mm", border=1, new_x="LMARGIN", new_y="NEXT")
    pdf.ln(5)

    pdf.set_font("Helvetica", "B", 10)
    pdf.cell(190, 8, txt=" PREDICTIVE NDT TEST RESULTS (AI MODULE)", border=1, new_x="LMARGIN", new_y="NEXT", fill=True)
    pdf.set_font("Helvetica", size=10)
    if prediction_ia == 0:
        pdf.cell(190, 10, txt=" Visual & Metallurgical AI Prediction: [X] PASS    [ ] FAIL", border=1, new_x="LMARGIN", new_y="NEXT")
    else:
        pdf.cell(190, 10, txt=" Visual & Metallurgical AI Prediction: [ ] PASS    [X] FAIL", border=1, new_x="LMARGIN", new_y="NEXT")

    if qualification:
        qual_text = " [X] DOES     [ ] DOES NOT meet the performance qualifications specified."
    else:
        qual_text = " [ ] DOES     [X] DOES NOT meet the performance qualifications specified."
    pdf.ln(5)

    pdf.set_font("Helvetica", "B", 10)
    pdf.cell(190, 8, txt=" QUALIFICATION RESULTS", border=1, new_x="LMARGIN", new_y="NEXT", fill=True)
    pdf.set_font("Helvetica", size=10)
    pdf.cell(190, 10, txt=qual_text, border=1, new_x="LMARGIN", new_y="NEXT")
    pdf.ln(5)

    cert_text = (
        "We, the undersigned, certify that the statements in this record are correct and that the "
        "welds were monitored and tested in accordance with the WeldTracker AI protocols and AWS D1.4/D1.4M."
    )
    pdf.multi_cell(190, 6, txt=cert_text, border=1)
    pdf.ln(10)
    pdf.cell(95, 8, txt=" Authorized By (QA/QC): _____________________", border=0)
    pdf.cell(95, 8, txt=" Organization: S2A INDUSTRIE HACKATHON", border=0, new_x="LMARGIN", new_y="NEXT")

    file_name = f"AWS_WeldRecord_{_safe_welder_id(welder_id)}.pdf"
    output_path = output_dir / file_name
    pdf.output(str(output_path))
    return file_name
