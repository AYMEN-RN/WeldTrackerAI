import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import type { WeldDataPoint, Anomaly, WeldWPS, WeldGaugeStatus, WeldMetrics } from "@/lib/weld";
import { DEFAULT_WPS } from "@/lib/weld";
import { GaugePanel } from "@/components/GaugePanel";
import { LiveChart } from "@/components/LiveChart";
import { AlertCenter } from "@/components/AlertCenter";
import { QualityIndicator } from "@/components/QualityIndicator";
import { Header } from "@/components/Header";
import type { WeldConfig } from "@/components/ConfigurationModal";
import { apiUrl } from "@/lib/apiBase";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

const IDLE_STATUS: WeldGaugeStatus = {
  voltage: "normal",
  current: "normal",
  speed: "normal",
  temperature: "normal",
};

const DEFAULT_CONFIG: WeldConfig = {
  voltageMin: "13",
  voltageMax: "16",
  currentMin: "85",
  currentMax: "90",
  speedMin: "55",
  speedMax: "60",
  tempMin: "10",
  tempMax: "250",
};

function Dashboard() {
  const [sessionId] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `session-${Date.now()}`,
  );
  const [history, setHistory] = useState<WeldDataPoint[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [quality, setQuality] = useState(100);
  const [qualitySource, setQualitySource] = useState<"ml" | "rules" | null>(null);
  const [wps, setWps] = useState<WeldWPS | null>(null);
  const [gaugeStatus, setGaugeStatus] = useState<WeldGaugeStatus>(IDLE_STATUS);
  const [config, setConfig] = useState<WeldConfig>(DEFAULT_CONFIG);
  const [metrics, setMetrics] = useState<WeldMetrics | null>(null);
  const [running, setRunning] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const historyRef = useRef<WeldDataPoint[]>([]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch(apiUrl("/api/system-config"));
        if (!res.ok) return;
        const data = (await res.json()) as WeldWPS;
        setConfig({
          voltageMin: String(data.voltage.min),
          voltageMax: String(data.voltage.max),
          currentMin: String(data.current.min),
          currentMax: String(data.current.max),
          speedMin: String(data.speed.min),
          speedMax: String(data.speed.max),
          tempMin: String(data.temperature.min),
          tempMax: String(data.temperature.max),
        });
      } catch {
        // Keep default config if endpoint is unavailable.
      }
    })();
  }, []);

  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      void (async () => {
        try {
          const res = await fetch(apiUrl("/api/weld/tick"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: sessionId, history: historyRef.current }),
          });
          if (!res.ok) {
            const t = await res.text();
            throw new Error(t || `HTTP ${res.status}`);
          }
          const data = (await res.json()) as {
            history: WeldDataPoint[];
            new_anomalies: Anomaly[];
            quality_score: number;
            quality_source: "ml" | "rules";
            wps: WeldWPS;
            status: WeldGaugeStatus;
            metrics: WeldMetrics;
          };
          setHistory(data.history);
          setAnomalies((prev) => [...prev.slice(-50), ...data.new_anomalies]);
          setQuality(data.quality_score);
          setQualitySource(data.quality_source);
          setWps(data.wps);
          setGaugeStatus(data.status);
          setMetrics(data.metrics);
          setBackendError(null);
        } catch (e) {
          setBackendError(e instanceof Error ? e.message : "Erreur backend");
        }
      })();
    }, 2000);

    return () => clearInterval(id);
  }, [running, sessionId]);

  const wpsEff = wps ?? DEFAULT_WPS;
  const latest = history[history.length - 1];

  const saveConfig = async (nextConfig: WeldConfig) => {
    const payload = {
      voltage: {
        min: Number(nextConfig.voltageMin),
        max: Number(nextConfig.voltageMax),
        unit: "V",
      },
      current: {
        min: Number(nextConfig.currentMin),
        max: Number(nextConfig.currentMax),
        unit: "A",
      },
      speed: { min: Number(nextConfig.speedMin), max: Number(nextConfig.speedMax), unit: "mm/min" },
      temperature: { min: Number(nextConfig.tempMin), max: Number(nextConfig.tempMax), unit: "C" },
    };

    const res = await fetch(apiUrl("/api/system-config"), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(err || "Failed to save system configuration");
    }
    setConfig(nextConfig);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        backendError={backendError}
        qualitySource={qualitySource}
        running={running}
        onToggleRunning={() => setRunning((r) => !r)}
        sessionId={sessionId}
        current={latest?.current ?? 200}
        voltage={latest?.voltage ?? 24}
        speed={latest?.speed ?? 20}
        temperature={latest?.temperature ?? 180}
        qualityScore={quality}
        config={config}
        onSaveConfig={saveConfig}
        qualification={metrics?.qualification ?? true}
      />

      <main className="mx-auto max-w-[1600px] p-4">
        <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <GaugePanel
            label="Tension"
            value={latest?.voltage ?? 24}
            min={10}
            max={35}
            unit="V"
            status={latest ? gaugeStatus.voltage : "normal"}
            wpsMin={wpsEff.voltage.min}
            wpsMax={wpsEff.voltage.max}
          />
          <GaugePanel
            label="Courant"
            value={latest?.current ?? 200}
            min={120}
            max={280}
            unit="A"
            status={latest ? gaugeStatus.current : "normal"}
            wpsMin={wpsEff.current.min}
            wpsMax={wpsEff.current.max}
          />
          <GaugePanel
            label="Vitesse"
            value={latest?.speed ?? 20}
            min={5}
            max={40}
            unit="mm/min"
            status={latest ? gaugeStatus.speed : "normal"}
            wpsMin={wpsEff.speed.min}
            wpsMax={wpsEff.speed.max}
          />
          <GaugePanel
            label="Température"
            value={latest?.temperature ?? 180}
            min={50}
            max={350}
            unit="°C"
            status={latest ? gaugeStatus.temperature : "normal"}
            wpsMin={wpsEff.temperature.min}
            wpsMax={wpsEff.temperature.max}
          />
        </div>

        <div className="mb-4 grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-3 font-mono text-xs">
            <div className="text-muted-foreground">Heat Input</div>
            <div className="mt-1 text-neon-blue">
              {metrics ? metrics.heat_input.toFixed(4) : "—"}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 font-mono text-xs">
            <div className="text-muted-foreground">Heat Input Avg (last 3)</div>
            <div className="mt-1 text-neon-green">
              {metrics ? metrics.heat_input_average.toFixed(4) : "—"}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 font-mono text-xs">
            <div className="text-muted-foreground">Heat Input Limit</div>
            <div className="mt-1 text-neon-orange">
              {metrics ? metrics.heat_input_limit.toFixed(4) : "—"}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 font-mono text-xs">
            <div className="text-muted-foreground">Qualification</div>
            <div
              className={`mt-1 ${metrics?.qualification === false ? "text-neon-red" : "text-neon-green"}`}
            >
              {metrics?.qualification === false ? "False" : "True"}
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <LiveChart
              data={history}
              dataKey="voltage"
              label="Arc — Tension"
              color="oklch(0.8 0.25 145)"
              wpsMin={wpsEff.voltage.min}
              wpsMax={wpsEff.voltage.max}
              unit="V"
            />
            <LiveChart
              data={history}
              dataKey="current"
              label="Arc — Courant"
              color="oklch(0.7 0.15 240)"
              wpsMin={wpsEff.current.min}
              wpsMax={wpsEff.current.max}
              unit="A"
            />
            <div className="grid grid-cols-2 gap-4">
              <LiveChart
                data={history}
                dataKey="speed"
                label="Vitesse d'Avance"
                color="oklch(0.78 0.18 65)"
                wpsMin={wpsEff.speed.min}
                wpsMax={wpsEff.speed.max}
                unit="mm/min"
              />
              <LiveChart
                data={history}
                dataKey="temperature"
                label="Température"
                color="oklch(0.62 0.27 25)"
                wpsMax={wpsEff.temperature.max}
                unit="°C"
              />
            </div>
          </div>

          <div className="space-y-4">
            <QualityIndicator score={quality} />
            <AlertCenter anomalies={anomalies} />

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Session
              </div>
              <div className="space-y-2">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-muted-foreground">Points de mesure</span>
                  <span className="text-foreground">{history.length}</span>
                </div>
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-muted-foreground">Anomalies totales</span>
                  <span className="text-neon-red">{anomalies.length}</span>
                </div>
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-muted-foreground">Durée</span>
                  <span className="text-foreground">
                    {history.length > 1
                      ? `${Math.round((history[history.length - 1].timestamp - history[0].timestamp) / 1000)}s`
                      : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
