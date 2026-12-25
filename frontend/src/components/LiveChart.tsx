import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { WeldDataPoint } from "@/lib/weld";

interface LiveChartProps {
  data: WeldDataPoint[];
  dataKey: keyof Omit<WeldDataPoint, "timestamp">;
  label: string;
  color: string;
  wpsMin?: number;
  wpsMax?: number;
  unit: string;
}

export function LiveChart({ data, dataKey, label, color, wpsMin, wpsMax, unit }: LiveChartProps) {
  const chartData = data.map((d) => ({
    time: new Date(d.timestamp).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
    value: d[dataKey],
  }));

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
        <span className="font-mono text-sm" style={{ color }}>
          {chartData[chartData.length - 1]?.value ?? "—"} {unit}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.01 250)" />
          <XAxis
            dataKey="time"
            tick={{ fill: "oklch(0.55 0.015 250)", fontSize: 10, fontFamily: "var(--font-mono)" }}
            stroke="oklch(0.25 0.01 250)"
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: "oklch(0.55 0.015 250)", fontSize: 10, fontFamily: "var(--font-mono)" }}
            stroke="oklch(0.25 0.01 250)"
            domain={["auto", "auto"]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.17 0.008 250)",
              border: "1px solid oklch(0.25 0.01 250)",
              borderRadius: "8px",
              fontFamily: "var(--font-mono)",
              fontSize: "12px",
              color: "oklch(0.9 0.01 250)",
            }}
          />
          {wpsMin !== undefined && (
            <ReferenceLine y={wpsMin} stroke="oklch(0.8 0.25 145 / 0.4)" strokeDasharray="4 4" />
          )}
          {wpsMax !== undefined && (
            <ReferenceLine y={wpsMax} stroke="oklch(0.8 0.25 145 / 0.4)" strokeDasharray="4 4" />
          )}
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
