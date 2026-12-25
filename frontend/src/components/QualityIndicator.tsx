import { motion } from "framer-motion";

interface QualityIndicatorProps {
  score: number;
}

export function QualityIndicator({ score }: QualityIndicatorProps) {
  const status =
    score >= 90 ? "excellent" : score >= 70 ? "acceptable" : score >= 50 ? "degraded" : "reject";
  const colors = {
    excellent: { text: "text-neon-green", bg: "bg-neon-green", label: "OK pour CND" },
    acceptable: { text: "text-neon-blue", bg: "bg-neon-blue", label: "Acceptable" },
    degraded: { text: "text-neon-orange", bg: "bg-neon-orange", label: "Surveillance requise" },
    reject: { text: "text-neon-red", bg: "bg-neon-red", label: "Non conforme" },
  };
  const c = colors[status];

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
        AI Predictor — Qualité Soudure
      </div>

      <div className="flex items-center gap-6">
        {/* Circular progress */}
        <div className="relative h-24 w-24 flex-shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-muted/20"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 42}`}
              animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - score / 100) }}
              transition={{ type: "spring", stiffness: 60 }}
              className={c.text}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span
              key={score}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className={`font-mono text-xl font-bold ${c.text}`}
            >
              {score}%
            </motion.span>
          </div>
        </div>

        <div className="flex-1">
          <div className={`text-lg font-bold ${c.text}`}>Qualité estimée</div>
          <div className="mt-1 flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${c.bg} animate-pulse-glow`} />
            <span className="font-mono text-sm text-muted-foreground">{c.label}</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted/30">
            <motion.div
              className={`h-full rounded-full ${c.bg}`}
              animate={{ width: `${score}%` }}
              transition={{ type: "spring", stiffness: 60 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
