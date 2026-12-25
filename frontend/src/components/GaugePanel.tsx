import { motion } from "framer-motion";

interface GaugeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  status: "normal" | "warning" | "critical";
  wpsMin?: number;
  wpsMax?: number;
}

const statusColor = {
  normal: "text-neon-green",
  warning: "text-neon-orange",
  critical: "text-neon-red",
};

const statusGlow = {
  normal: "shadow-[0_0_20px_var(--neon-green)]",
  warning: "shadow-[0_0_20px_var(--neon-orange)]",
  critical: "shadow-[0_0_20px_var(--neon-red)]",
};

const statusBorder = {
  normal: "border-neon-green/30",
  warning: "border-neon-orange/30",
  critical: "border-neon-red/30",
};

export function GaugePanel({ label, value, min, max, unit, status, wpsMin, wpsMax }: GaugeProps) {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const angle = -135 + (pct / 100) * 270;

  return (
    <div
      className={`relative rounded-xl border bg-card p-4 ${statusBorder[status]} ${status === "critical" ? "animate-alert-flash" : ""}`}
    >
      <div className="mb-2 text-center font-mono text-xs uppercase tracking-widest text-muted-foreground">
        {label}
      </div>

      <div className="relative mx-auto h-32 w-32">
        {/* Background arc */}
        <svg viewBox="0 0 120 120" className="h-full w-full">
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray="235.6 78.5"
            strokeDashoffset="-39.3"
            strokeLinecap="round"
            className="text-muted/30"
          />
          {/* WPS range indicator */}
          {wpsMin !== undefined && wpsMax !== undefined && (
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${((wpsMax - wpsMin) / (max - min)) * 235.6} ${314 - ((wpsMax - wpsMin) / (max - min)) * 235.6}`}
              strokeDashoffset={`${-39.3 - ((wpsMin - min) / (max - min)) * 235.6}`}
              strokeLinecap="round"
              className="text-neon-green/20"
            />
          )}
        </svg>

        {/* Needle */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{ rotate: angle }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
        >
          <div
            className={`h-12 w-0.5 origin-bottom ${statusColor[status]} rounded-full`}
            style={{ transform: "translateY(-25%)" }}
          />
        </motion.div>

        {/* Center value */}
        <div className="absolute inset-0 flex items-center justify-center pt-6">
          <motion.span
            key={value}
            initial={{ opacity: 0.5, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`font-mono text-2xl font-bold ${statusColor[status]}`}
          >
            {value}
          </motion.span>
        </div>
      </div>

      <div className="mt-1 text-center font-mono text-sm text-muted-foreground">{unit}</div>

      {/* Status indicator */}
      <div className="mt-2 flex items-center justify-center gap-2">
        <div
          className={`h-2 w-2 rounded-full bg-neon-green ${status === "normal" ? statusGlow.normal : "opacity-20"}`}
        />
        <div
          className={`h-2 w-2 rounded-full bg-neon-orange ${status === "warning" ? statusGlow.warning : "opacity-20"}`}
        />
        <div
          className={`h-2 w-2 rounded-full bg-neon-red ${status === "critical" ? statusGlow.critical : "opacity-20"}`}
        />
      </div>
    </div>
  );
}
