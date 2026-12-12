import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDay } from "@/utils/dates";
import type { WeekPoint } from "@/utils/journal";
import { AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chart-theme";

/** Days per week with a reported exposure and with a reported symptom, side by side. */
export function WeeklyPatternChart({ data }: { data: WeekPoint[] }) {
  const description = `Weekly reported days. ${data
    .map((w) => `Week of ${formatDay(w.label, "d MMM")}: ${w.exposureDays} exposure days, ${w.symptomDays} symptom days`)
    .join(". ")}`;
  return (
    <div role="img" aria-label={description} className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -20 }} barGap={3}>
          <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
          <XAxis
            dataKey="label"
            tickFormatter={(v: string) => formatDay(v, "d MMM")}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
          />
          <YAxis domain={[0, 7]} ticks={[0, 1, 2, 3, 4, 5, 6, 7]} tick={AXIS_TICK} tickLine={false} axisLine={false} />
          <Tooltip {...TOOLTIP_STYLE} labelFormatter={(v) => `Week of ${formatDay(String(v), "d MMM")}`} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
          <Bar name="Days with reported exposure" dataKey="exposureDays" fill={CHART_COLORS.exposure} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
          <Bar name="Days with reported symptoms" dataKey="symptomDays" fill={CHART_COLORS.symptom} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
