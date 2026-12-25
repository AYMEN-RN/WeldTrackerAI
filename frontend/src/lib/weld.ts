/** Types partagés avec l’API Python — aucune logique métier côté client. */

export interface WeldDataPoint {
  timestamp: number;
  voltage: number;
  current: number;
  speed: number;
  temperature: number;
  heat_input?: number;
  heat_input_average?: number;
  heat_input_limit?: number;
}

export type Severity = "warning" | "critical";

export interface Anomaly {
  timestamp: number;
  type: string;
  severity: Severity;
  message: string;
}

export type GaugeStatus = "normal" | "warning" | "critical";

export interface WeldWPS {
  voltage: { min: number; max: number; unit: string };
  current: { min: number; max: number; unit: string };
  speed: { min: number; max: number; unit: string };
  temperature: { min: number; max: number; unit: string };
}

/** Aligné sur `backend/model.py` — secours si l’API n’a pas encore répondu. */
export const DEFAULT_WPS: WeldWPS = {
  voltage: { min: 13, max: 16, unit: "V" },
  current: { min: 85, max: 90, unit: "A" },
  speed: { min: 55, max: 60, unit: "mm/min" },
  temperature: { min: 10, max: 250, unit: "C" },
};

export interface WeldGaugeStatus {
  voltage: GaugeStatus;
  current: GaugeStatus;
  speed: GaugeStatus;
  temperature: GaugeStatus;
}

export interface WeldMetrics {
  heat_input: number;
  heat_input_average: number;
  heat_input_limit: number;
  qualification: boolean;
  alerts: string[];
}
