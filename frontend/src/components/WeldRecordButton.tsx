import { useCallback, useState } from "react";
import { apiUrl } from "@/lib/apiBase";

interface WeldRecordButtonProps {
  welderId: string;
  wpsNo: string;
  current: number;
  voltage: number;
  speed: number;
  temperature: number;
  prediction: 0 | 1;
  qualification: boolean;
}

export function WeldRecordButton({
  welderId,
  wpsNo,
  current,
  voltage,
  speed,
  temperature,
  prediction,
  qualification,
}: WeldRecordButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onGenerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(apiUrl("/api/generate-report"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          welder_id: welderId,
          wps_no: wpsNo,
          courant: current,
          tension: voltage,
          vitesse: speed,
          temp: temperature,
          prediction_ia: prediction,
          qualification,
        }),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "AWS_WeldRecord.pdf";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate report");
    } finally {
      setLoading(false);
    }
  }, [welderId, wpsNo, current, voltage, speed, temperature, prediction, qualification]);

  return (
    <div className="flex flex-col items-end gap-1">
      {error && (
        <span className="max-w-[240px] text-right font-mono text-[10px] text-destructive">
          {error}
        </span>
      )}
      <button
        type="button"
        disabled={loading}
        onClick={() => void onGenerate()}
        className="rounded-lg border border-neon-green/30 bg-neon-green/10 px-3 py-1.5 font-mono text-xs text-neon-green transition-colors hover:bg-neon-green/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate Weld Record"}
      </button>
    </div>
  );
}
