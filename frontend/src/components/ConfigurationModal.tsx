import { useEffect, useState } from "react";

export interface WeldConfig {
  voltageMax: string;
  voltageMin: string;
  currentMax: string;
  currentMin: string;
  tempMax: string;
  tempMin: string;
  speedMax: string;
  speedMin: string;
}

interface ConfigurationModalProps {
  open: boolean;
  initialConfig: WeldConfig;
  onClose: () => void;
  onSave: (nextConfig: WeldConfig) => void | Promise<void>;
  isSaving?: boolean;
}

export function ConfigurationModal({
  open,
  initialConfig,
  onClose,
  onSave,
  isSaving = false,
}: ConfigurationModalProps) {
  const [config, setConfig] = useState<WeldConfig>(initialConfig);

  useEffect(() => {
    if (open) {
      setConfig(initialConfig);
    }
  }, [open, initialConfig]);

  if (!open) return null;

  const NumberField = ({
    id,
    label,
    unit,
    value,
  }: {
    id: keyof WeldConfig;
    label: string;
    unit: string;
    value: string;
  }) => (
    <label className="block rounded-lg border border-border bg-surface p-3">
      <span className="mb-1 block font-mono text-xs uppercase tracking-wider text-muted-foreground">
        {label} ({unit})
      </span>
      <input
        type="number"
        value={value}
        onChange={(e) => setConfig((prev) => ({ ...prev, [id]: e.target.value }))}
        disabled={isSaving}
        className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm text-foreground outline-none ring-offset-background focus:ring-2 focus:ring-neon-green"
      />
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-3xl rounded-xl border border-border bg-card shadow-2xl">
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-mono text-lg font-semibold tracking-wider text-foreground">
            System Configuration
          </h2>
          <p className="mt-1 font-mono text-xs text-muted-foreground">Welding Parameter Limits</p>
        </div>

        <div className="grid gap-4 p-5 md:grid-cols-2">
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-neon-blue">Voltage</h3>
            <NumberField id="voltageMax" label="Tension Max" unit="V" value={config.voltageMax} />
            <NumberField id="voltageMin" label="Tension Min" unit="V" value={config.voltageMin} />
          </div>
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-neon-green">Current</h3>
            <NumberField id="currentMax" label="Courant Max" unit="A" value={config.currentMax} />
            <NumberField id="currentMin" label="Courant Min" unit="A" value={config.currentMin} />
          </div>
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-neon-orange">
              Temperature
            </h3>
            <NumberField id="tempMax" label="Température Max" unit="°C" value={config.tempMax} />
            <NumberField id="tempMin" label="Température Min" unit="°C" value={config.tempMin} />
          </div>
          <div className="space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-widest text-neon-red">Speed</h3>
            <NumberField id="speedMax" label="Vitesse Max" unit="mm/min" value={config.speedMax} />
            <NumberField id="speedMin" label="Vitesse Min" unit="mm/min" value={config.speedMin} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg border border-input bg-secondary px-4 py-2 font-mono text-xs text-secondary-foreground transition-colors hover:bg-accent"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(config)}
            disabled={isSaving}
            className="rounded-lg border border-neon-green/30 bg-neon-green/10 px-4 py-2 font-mono text-xs text-neon-green transition-colors hover:bg-neon-green/20"
          >
            {isSaving ? "Saving..." : "Save Configuration"}
          </button>
        </div>
      </div>
    </div>
  );
}
