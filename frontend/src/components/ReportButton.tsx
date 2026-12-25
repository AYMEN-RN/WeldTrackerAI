import { useCallback, useState } from "react";
import type { WeldDataPoint } from "@/lib/weld";
import { apiUrl } from "@/lib/apiBase";

interface ReportButtonProps {
  sessionId: string;
  history: WeldDataPoint[];
  qualityScore: number;
  /** Numéro WPS affiché sur le PDF AWS (ex. procédure interne). */
  wpsNo?: string;
}

export function ReportButton({
  sessionId,
  history,
  qualityScore,
  wpsNo = "PEC/MCPI/11",
}: ReportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/api/weld/record-pdf"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          welder_id: sessionId,
          wps_no: wpsNo,
          quality_score: qualityScore,
          history,
          pass_quality_threshold: 70,
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || `HTTP ${res.status}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safe = sessionId.replace(/[^\w.-]+/g, "_").slice(0, 64) || "record";
      a.download = `AWS_WeldRecord_${safe}.pdf`;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      const msg =
        e instanceof TypeError && String(e.message).toLowerCase().includes("fetch")
          ? "Impossible de joindre l’API (vérifiez que uvicorn tourne sur le port 8000 et redémarrez npm run dev)."
          : e instanceof Error
            ? e.message
            : "Erreur lors de la génération du PDF";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [sessionId, wpsNo, history, qualityScore]);

  return (
    <div className="flex flex-col items-end gap-1">
      {error && (
        <span
          className="max-w-[220px] text-right font-mono text-[10px] text-destructive"
          title={error}
        >
          PDF: {error}
        </span>
      )}
      <button
        type="button"
        disabled={loading}
        onClick={() => void generate()}
        className="flex items-center gap-2 rounded-lg border border-neon-green/30 bg-neon-green/10 px-4 py-2.5 font-mono text-sm font-medium text-neon-green transition-all hover:bg-neon-green/20 hover:shadow-[0_0_15px_var(--neon-green)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        {loading ? "Génération…" : "Générer Weld Record"}
      </button>
    </div>
  );
}
