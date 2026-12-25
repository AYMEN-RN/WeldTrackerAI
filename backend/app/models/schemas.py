from __future__ import annotations

from pydantic import AliasChoices, BaseModel, Field


class SensorDataResponse(BaseModel):
    current: float = Field(..., description="Current in ampere (A)")
    voltage: float = Field(..., description="Voltage in volt (V)")
    speed: float = Field(..., description="Wire speed in mm/min")
    temperature: float = Field(..., description="Temperature in Celsius")
    heat_input: float = Field(..., description="Heat input based on sensor values")
    heat_input_average: float = Field(..., description="Rolling average on the last 3 samples")
    heat_input_limit: float = Field(..., description="Maximum acceptable heat input from configured bounds")
    alerts: list[str] = Field(default_factory=list, description="Current alerts")
    qualification: bool = Field(..., description="Overall qualification state based on limits")
    status: str = Field(..., description="Sensor state (NORMAL/ANOMALY)")


class PredictRequest(BaseModel):
    current: float
    voltage: float
    speed: float
    temperature: float


class PredictResponse(BaseModel):
    prediction: int = Field(..., ge=0, le=1, description="0=PASS, 1=FAIL")
    status: str = Field(..., description="PASS or FAIL")


class GenerateReportRequest(BaseModel):
    welder_id: str = Field(..., min_length=1, max_length=120)
    wps_no: str = Field(..., min_length=1, max_length=120)
    courant: float = Field(..., validation_alias=AliasChoices("courant", "current"))
    tension: float = Field(..., validation_alias=AliasChoices("tension", "voltage"))
    vitesse: float = Field(..., validation_alias=AliasChoices("vitesse", "speed"))
    temp: float = Field(..., validation_alias=AliasChoices("temp", "temperature"))
    prediction_ia: int = Field(..., ge=0, le=1, validation_alias=AliasChoices("prediction_ia", "prediction"))
    qualification: bool = Field(True, description="Whether the weld meets performance qualifications")


class GenerateReportResponse(BaseModel):
    message: str
    file: str


class WeldTickResponse(BaseModel):
    current: float
    voltage: float
    speed: float
    temperature: float
    sensor_status: str
    ai_prediction: int = Field(..., ge=0, le=1)
    weld_quality: str


class WeldPoint(BaseModel):
    timestamp: int
    voltage: float
    current: float
    speed: float
    temperature: float


class WeldAnomaly(BaseModel):
    timestamp: int
    type: str
    severity: str
    message: str


class WeldTickRequest(BaseModel):
    session_id: str = Field(..., min_length=1)
    history: list[WeldPoint] = Field(default_factory=list)


class WeldTickCompatResponse(BaseModel):
    history: list[WeldPoint]
    new_anomalies: list[WeldAnomaly]
    quality_score: int = Field(..., ge=0, le=100)
    quality_source: str
    wps: dict[str, object]
    status: dict[str, str]
    metrics: dict[str, object]


class WeldRange(BaseModel):
    min: float
    max: float
    unit: str


class WeldTemperatureRange(BaseModel):
    min: float
    max: float
    unit: str


class WeldRecordPdfRequest(BaseModel):
    welder_id: str = Field(..., min_length=1, max_length=120)
    wps_no: str = Field(default="PEC/MCPI/11", min_length=1, max_length=120)
    quality_score: float = Field(default=100.0, ge=0, le=100)
    history: list[WeldPoint] = Field(default_factory=list)
    pass_quality_threshold: float = Field(default=70.0, ge=0, le=100)


class WeldSystemConfiguration(BaseModel):
    voltage: WeldRange
    current: WeldRange
    speed: WeldRange
    temperature: WeldTemperatureRange


class WeldSystemConfigurationUpdate(BaseModel):
    voltage: WeldRange
    current: WeldRange
    speed: WeldRange
    temperature: WeldTemperatureRange
