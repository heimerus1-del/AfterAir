import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Frequency } from "@/utils/journal";
import { AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chart-theme";

/** Horizontal bars: on how many recorded days each item was reported. */
export function FrequencyBars({
  data,
  tone,
  label,
}: {
  data: Frequency[];
  tone: "exposure" | "symptom";
  label: string;
}) {
  const height = Math.max(120, data.length * 40 + 36);
  const description = `${label}: ${data.map((d) => `${d.label} ${d.days} days`).join(", ")}`;
  return (
    <div role="img" aria-label={description} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barCategoryGap={10}>
          <CartesianGrid horizontal={false} stroke={CHART_COLORS.grid} />
          <XAxis type="number" allowDecimals={false} tick={AXIS_TICK} tickLine={false} axisLine={false} />
          <YAxis
            type="category"
            dataKey="label"
            width={132}
            tick={{ ...AXIS_TICK, fill: "var(--foreground)" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip {...TOOLTIP_STYLE} formatter={(value) => [`${String(value)} days reported`, ""]} separator="" />
          <Bar dataKey="days" fill={CHART_COLORS[tone]} radius={[0, 4, 4, 0]} maxBarSize={18} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
