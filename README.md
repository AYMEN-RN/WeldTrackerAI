# WeldTracker AI — Real-Time Welding Quality Monitoring

> **An end-to-end welding supervision dashboard that streams live sensor telemetry, predicts weld quality with machine learning, and generates AWS-style qualification records as PDF reports.**

![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Build-Vite%207-646CFF?logo=vite&logoColor=white)
![scikit-learn](https://img.shields.io/badge/ML-scikit--learn-F7931E?logo=scikitlearn&logoColor=white)

---

## Overview

I built **WeldTracker AI** during the **S2A Industrie Hackathon** to tackle a very concrete industrial problem: welding quality is usually checked *after* the fact, through visual inspection or destructive testing. By then, a defective weld is already expensive to fix.

WeldTracker AI flips that around. It simulates an IoT-enabled welding station (current, voltage, wire-feed speed and interpass temperature), streams those measurements into a control-room dashboard, and uses a trained machine-learning model **plus** deterministic welding rules to qualify every moment of the weld in real time.

When the operator needs proof, the platform produces a clean, AWS D1.4/D1.4M-inspired **Weld Qualification Test Record** as a downloadable PDF, complete with telemetry averages, calculated heat input, the AI verdict and the qualification result.

I wrote both sides of the stack myself:

- A **Python FastAPI** backend that handles sensor acquisition, feature engineering, model inference, rule-based qualification, live WebSocket streaming and PDF generation.
- A **React + TypeScript** dashboard with a dark industrial "control room" UI, live charts, animated gauges, anomaly alerts, editable WPS limits and one-click report export.

---

## Key Features

- **Live telemetry** — Current (A), voltage (V), wire-feed speed (mm/min) and temperature (°C) are refreshed every 2 seconds through a polling tick endpoint.
- **Heat input monitoring** — Computes instantaneous heat input, a rolling 3-sample average, and the maximum allowable heat input derived from the configured WPS limits.
- **AI weld-quality prediction** — A `scikit-learn` `RandomForestClassifier` predicts `PASS (0)` or `FAIL (1)` from the five physical features it was trained on (including heat input).
- **Rule-based qualification** — Every sensor value is checked against configurable minimum/maximum bounds; out-of-range readings raise descriptive alerts and affect the overall qualification state.
- **Live dashboard** — Animated gauges with status indicators (normal / warning / critical), four real-time line charts, a global quality score, and an alert center.
- **Editable system configuration** — WPS limits can be updated from the UI and are validated server-side before being applied.
- **Standardized PDF reports** — Generates an AWS-style weld record with welder ID, WPS number, telemetry averages, heat input, AI prediction and qualification verdict.
- **REST + WebSocket API** — Clean FastAPI routes documented automatically at `/docs`, plus a `/ws/sensors` stream for live integration.
- **Ready for the field** — CORS configuration, environment-based settings, Vite dev proxy, and graceful error reporting when the backend is unreachable.

---

## How It Works

```text
┌─────────────────────────┐        ┌──────────────────────────────────────────┐
│  Sensor Simulation      │        │            FastAPI Backend               │
│  backend/app/modules    │───────▶│                                          │
│  • current / voltage    │        │  SensorService ──▶ heat input & alerts   │
│  • speed / temperature  │        │  AIService     ──▶ ML prediction         │
└─────────────────────────┘        │  SystemConfig  ──▶ WPS limits            │
                                   │  ReportService ──▶ PDF weld record       │
                                   └───────────────┬──────────────────────────┘
                                                   │ REST /api/*  +  WS /ws/sensors
                                                   ▼
                                   ┌──────────────────────────────────────────┐
                                   │        React Control Room Dashboard      │
                                   │  • Gauges & live charts                  │
                                   │  • Quality score & alert center          │
                                   │  • Configuration modal                   │
                                   │  • "Generate Weld Record" button         │
                                   └──────────────────────────────────────────┘
```

### The physics behind the model

Heat input is the core welding metric used throughout the project:

```text
Heat Input (kJ/mm) = (Voltage × Current × 60) / (Wire speed × 1000)
```

The bundled model (`backend/app/models_ai/weldtracker_model_pec.joblib`) was trained on five features:

`Courant_A`, `Tension_V`, `Vitesse_mm_min`, `Temp_Interpasse_C`, `Heat_Input_kJ_mm`

At inference time the API computes heat input from the raw sensor readings, feeds all five features to the model, and returns a pass/fail prediction. Independent of the ML result, the rule engine compares each value against the configured WPS bounds and computes the maximum permissible heat input from the upper voltage/current limits and the lower speed limit.

A moment qualifies (`qualification = true`) when the rolling heat-input average stays at or below that limit.

---

## Tech Stack

### Backend
| Layer | Technology |
|---|---|
| Web framework | FastAPI |
| ASGI server | Uvicorn |
| Validation & settings | Pydantic v2, pydantic-settings |
| Machine learning | scikit-learn, joblib, NumPy |
| PDF generation | fpdf2 |
| Real-time transport | WebSocket (native FastAPI support) |

### Frontend
| Layer | Technology |
|---|---|
| UI framework | React 19 + TypeScript |
| Build tool | Vite 7 |
| Routing | TanStack Router |
| Styling | Tailwind CSS 4, custom industrial dark theme |
| Animation | Framer Motion |
| Charts | Recharts |
| Icons | Lucide React |
| Linting / formatting | ESLint 9, Prettier |

---

## Project Structure

```text
PIPENOVAX/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS, lifespan, health routes
│   │   ├── config.py                # Environment-based settings
│   │   ├── models/
│   │   │   └── schemas.py           # Pydantic request/response models
│   │   ├── modules/
│   │   │   ├── capteur.py           # Welding sensor simulator
│   │   │   └── Record_generator.py  # AWS-style PDF report builder
│   │   ├── routers/
│   │   │   ├── sensor_routes.py     # GET /api/sensors, WS /ws/sensors
│   │   │   ├── prediction_routes.py # POST /api/predict
│   │   │   ├── weld_routes.py       # POST /api/weld/tick, /tick-simple, /record-pdf
│   │   │   ├── report_routes.py     # POST /api/generate-report
│   │   │   └── config_routes.py     # GET / PUT /api/system-config
│   │   ├── services/
│   │   │   ├── sensor_service.py         # Heat input, bounds checks, alerts
│   │   │   ├── ai_service.py             # Feature building & model inference
│   │   │   ├── system_config_service.py  # Thread-safe WPS configuration
│   │   │   └── report_service.py         # Report orchestration
│   │   ├── utils/
│   │   │   └── model_loader.py      # Lazy singleton model loader
│   │   └── models_ai/
│   │       └── weldtracker_model_pec.joblib
│   └── reports/                     # Generated PDF records
├── frontend/
│   ├── src/
│   │   ├── components/              # Header, Gauges, Charts, Alerts, Config modal...
│   │   ├── routes/                  # TanStack Router pages (/ and 404)
│   │   ├── lib/                     # API base URL, shared types, defaults
│   │   └── styles.css               # Industrial dark theme (OKLCH palette)
│   ├── vite.config.ts               # Dev server, /api and /ws proxy
│   └── package.json
├── requirements.txt
└── README.md
```

---

## Getting Started

### Prerequisites

- **Python 3.11+**
- **Node.js 20+** and **npm**
- Windows, macOS or Linux (the project was developed and tested on Windows/PowerShell)

### 1. Clone and install

```bash
git clone <your-repository-url>
cd PIPENOVAX
```

### 2. Backend setup

From the project root:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Then start the API:

```powershell
cd backend
python -m uvicorn app.main:app --reload
```

The API runs at **http://127.0.0.1:8000**.
Interactive documentation is available at **http://127.0.0.1:8000/docs**.

> On macOS/Linux, activate the environment with `source venv/bin/activate` and use the same `uvicorn` command.

### 3. Frontend setup

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

### 4. Environment configuration (optional)

| Variable | Location | Default | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | `frontend/.env` | *(empty)* | Absolute backend URL. Leave empty in development to use the Vite proxy (`/api` and `/ws` → `127.0.0.1:8000`). |
| `CORS_ORIGINS` | backend `.env` or shell | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated list of allowed frontend origins. |
| `MODEL_PATH` | backend `.env` or shell | `app/models_ai/weldtracker_model_pec.joblib` | Path to the joblib model, relative to `backend/`. |
| `WEBSOCKET_INTERVAL_SECONDS` | backend `.env` or shell | `2.0` | Delay between WebSocket telemetry frames. |

---

## API Reference

Base URL: `http://127.0.0.1:8000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` (alias `/health`) | Service health check |
| `GET` | `/api` | Service metadata and endpoint index |
| `GET` | `/api/sensors` | One sensor reading with heat input, alerts and qualification |
| `WS` | `/ws/sensors` | Live sensor stream (JSON frames at the configured interval) |
| `POST` | `/api/predict` | Predict weld quality from `current`, `voltage`, `speed`, `temperature` |
| `POST` | `/api/weld/tick` | Session tick: appends the next data point and returns history, anomalies, quality score, WPS, statuses and metrics |
| `POST` | `/api/weld/tick-simple` | Lightweight tick returning the raw reading and prediction only |
| `POST` | `/api/weld/record-pdf` | Generates a PDF from the latest session history point and quality score |
| `POST` | `/api/generate-report` | Generates a PDF from explicit telemetry values and a prediction |
| `GET` | `/api/system-config` | Returns the current WPS limits |
| `PUT` | `/api/system-config` | Updates WPS limits (validated: `min < max` for each parameter) |

### Example — predict weld quality

```bash
curl -X POST http://127.0.0.1:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"current": 87, "voltage": 14, "speed": 57, "temperature": 120}'
```

```json
{
  "prediction": 0,
  "status": "PASS"
}
```

### Example — run a dashboard tick

```bash
curl -X POST http://127.0.0.1:8000/api/weld/tick \
  -H "Content-Type: application/json" \
  -d '{"session_id": "demo-session", "history": []}'
```

### Default WPS bounds

| Parameter | Min | Max | Unit |
|---|---|---|---|
| Voltage | 13 | 16 | V |
| Current | 85 | 90 | A |
| Wire-feed speed | 55 | 60 | mm/min |
| Temperature | 10 | 250 | °C |

Derived maximum heat input with these defaults: **1.5709 kJ/mm**.

---

## Dashboard Tour

1. **Header** — live status indicator, backend error reporting, source of the quality score (`ML (.joblib)` or rules), pause/resume, configuration and report export.
2. **Gauges** — one animated gauge per welding parameter with normal/warning/critical color coding.
3. **Metric strip** — instantaneous heat input, rolling 3-sample average, limit and qualification flag.
4. **Live charts** — voltage, current, speed and temperature over time, with WPS bounds drawn as dashed reference lines.
5. **Quality indicator** — global weld quality score with color-coded verdict.
6. **Alert center** — timestamped list of anomalies (out-of-range values, heat-input limit exceeded), with critical alerts highlighted.
7. **Session panel** — measurement count, total anomalies and session duration.

---

## Report Generation

Clicking **Generate Weld Record** calls `POST /api/generate-report` with the latest readings, prediction and qualification state. The backend builds a PDF named `AWS_WeldRecord_<welder-id>.pdf` inside `backend/reports/` and streams it back to the browser. The document includes:

- Welder name/ID, date, WPS number and process (GTAW)
- Telemetry averages (current, voltage, speed, temperature)
- Calculated heat input
- AI prediction verdict (PASS / FAIL)
- Qualification result (does / does not meet the specified performance qualifications)
- QA/QC certification and signature block

Generated reports are also kept on disk in `backend/reports/` for traceability.

---

## Production Build

```bash
cd frontend
npm run build      # outputs frontend/dist
npm run preview    # serves the production bundle locally
```

For a deployed frontend, set `VITE_API_BASE_URL` to the public backend URL and add the frontend origin to `CORS_ORIGINS` on the server.

---

## Troubleshooting

| Symptom | Cause & Fix |
|---|---|
| `Failed to fetch` in the dashboard | Backend is not running on port 8000. Start `uvicorn app.main:app --reload` from `backend/`. |
| CORS error in production | Add your frontend origin to the backend `CORS_ORIGINS` setting. |
| `GET /health` returns 404 | Use `/api/health`, or `/health` (alias is enabled). |
| Port already in use | Another process is bound to 8000 or 5173. Stop it or run Uvicorn with `--port <port>`. |
| Model loading warning | The bundled model was pickled with scikit-learn 1.6.1; it still loads and predicts correctly on newer versions, and startup warnings are suppressed. |

---

## Lessons & Design Decisions

- **Simulation first, hardware later.** Separating the sensor simulator (`capteur.py`) from the service layer means a real PLC or sensor gateway can replace it without touching the API or UI.
- **ML + rules, not ML alone.** The random forest gives a statistical quality signal, while explicit WPS bounds and heat-input limits provide the deterministic safety checks a welding engineer expects.
- **Explainability on screen.** Every alert and metric has a human-readable message and unit, so an operator can understand *why* a weld was flagged.
- **No business logic in the browser.** The frontend only renders what the API returns; all calculations live on the backend, where they can be audited and tested.
- **Traceability by default.** Every generated weld record is saved as a PDF with a deterministic name, making demo sessions and audit trails reproducible.

---

## Author

Built with care for the **S2A Industrie Hackathon** — from sensor simulation and model integration to the industrial dashboard and AWS-style reporting.

If you have questions, ideas or feedback, feel free to reach out or open an issue.
