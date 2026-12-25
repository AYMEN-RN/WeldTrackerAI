import { useMemo, useState } from "react";
import { ConfigurationModal, type WeldConfig } from "@/components/ConfigurationModal";
import { WeldRecordButton } from "@/components/WeldRecordButton";

interface HeaderProps {
  backendError: string | null;
  qualitySource: "ml" | "rules" | null;
  running: boolean;
  onToggleRunning: () => void;
  sessionId: string;
  current: number;
  voltage: number;
  speed: number;
  temperature: number;
  qualityScore: number;
  config: WeldConfig;
  onSaveConfig: (nextConfig: WeldConfig) => Promise<void>;
  qualification: boolean;
}

export function Header({
  backendError,
  qualitySource,
  running,
  onToggleRunning,
  sessionId,
  current,
  voltage,
  speed,
  temperature,
  qualityScore,
  config,
  onSaveConfig,
  qualification,
}: HeaderProps) {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  const prediction = useMemo<0 | 1>(() => (qualityScore >= 70 ? 0 : 1), [qualityScore]);

  const saveConfiguration = async (nextConfig: WeldConfig) => {
    setIsSavingConfig(true);
    try {
      await onSaveConfig(nextConfig);
    } finally {
      setIsSavingConfig(false);
    }
    setIsConfigOpen(false);
  };

  return (
    <>
      <header className="border-b border-border bg-surface px-6 py-3">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neon-green/10">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-neon-green"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="font-mono text-sm font-bold tracking-wider text-foreground">
                WELDTRACKER AI
              </h1>
              <p className="font-mono text-[10px] tracking-widest text-muted-foreground">
                SURVEILLANCE SOUDAGE — CONTROL ROOM
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {backendError && (
              <span
                className="max-w-xs truncate font-mono text-xs text-destructive"
                title={backendError}
              >
                Backend: {backendError}
              </span>
            )}
            {qualitySource && (
              <span className="rounded border border-border bg-secondary px-2 py-1 font-mono text-[10px] text-muted-foreground">
                Score: {qualitySource === "ml" ? "ML (.joblib)" : "Règles"}
              </span>
            )}
            <div className="flex items-center gap-2">
              <div
                className={`h-2 w-2 rounded-full ${running ? "animate-pulse-glow bg-neon-green" : "bg-muted-foreground"}`}
              />
              <span className="font-mono text-xs text-muted-foreground">
                {running ? "LIVE" : "PAUSED"}
              </span>
            </div>
            <button
              onClick={onToggleRunning}
              className="rounded-lg border border-border bg-secondary px-3 py-1.5 font-mono text-xs text-secondary-foreground transition-colors hover:bg-accent"
            >
              {running ? "⏸ Pause" : "▶ Démarrer"}
            </button>
            <button
              onClick={() => setIsConfigOpen(true)}
              className="rounded-lg border border-neon-blue/30 bg-neon-blue/10 px-3 py-1.5 font-mono text-xs text-neon-blue transition-colors hover:bg-neon-blue/20"
            >
              Configuration
            </button>
            <WeldRecordButton
              welderId={sessionId}
              wpsNo="PEC/MCPI/11"
              current={current}
              voltage={voltage}
              speed={speed}
              temperature={temperature}
              prediction={prediction}
              qualification={qualification}
            />
          </div>
        </div>
      </header>

      <ConfigurationModal
        open={isConfigOpen}
        initialConfig={config}
        onClose={() => setIsConfigOpen(false)}
        onSave={saveConfiguration}
        isSaving={isSavingConfig}
      />
    </>
  );
}
