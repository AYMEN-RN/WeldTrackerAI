import { motion, AnimatePresence } from "framer-motion";
import type { Anomaly } from "@/lib/weld";

interface AlertCenterProps {
  anomalies: Anomaly[];
}

export function AlertCenter({ anomalies }: AlertCenterProps) {
  const hasCritical = anomalies.some((a) => a.severity === "critical");

  return (
    <div
      className={`rounded-xl border p-4 ${hasCritical ? "border-neon-red/50 bg-neon-red/5" : "border-border bg-card"}`}
    >
      <div className="mb-3 flex items-center gap-2">
        <div
          className={`h-3 w-3 rounded-full ${hasCritical ? "animate-alert-flash bg-neon-red" : anomalies.length > 0 ? "animate-pulse-glow bg-neon-orange" : "bg-neon-green"}`}
        />
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Centre d'Alertes
        </span>
        {anomalies.length > 0 && (
          <span className="ml-auto rounded-full bg-neon-red/20 px-2 py-0.5 font-mono text-xs text-neon-red">
            {anomalies.length}
          </span>
        )}
      </div>

      <div className="max-h-48 space-y-2 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {anomalies.length === 0 ? (
            <div className="py-6 text-center font-mono text-xs text-muted-foreground">
              ✓ Aucune anomalie détectée
            </div>
          ) : (
            anomalies
              .slice(-10)
              .reverse()
              .map((a, i) => (
                <motion.div
                  key={`${a.timestamp}-${a.type}-${i}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className={`rounded-lg border px-3 py-2 font-mono text-xs ${
                    a.severity === "critical"
                      ? "border-neon-red/30 bg-neon-red/10 text-neon-red"
                      : "border-neon-orange/30 bg-neon-orange/10 text-neon-orange"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{a.severity === "critical" ? "⚠" : "⚡"}</span>
                    <span className="flex-1">{a.message}</span>
                    <span className="text-muted-foreground">
                      {new Date(a.timestamp).toLocaleTimeString("fr-FR")}
                    </span>
                  </div>
                </motion.div>
              ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
