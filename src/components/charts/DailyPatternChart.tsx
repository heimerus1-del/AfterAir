import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatDay } from "@/utils/dates";
import type { DayPoint } from "@/utils/journal";
import { AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chart-theme";

/**
 * Reported exposure hours (bars) and number of reported symptoms (line) per day.
 * Two separate scales are drawn on purpose: the chart places records side by side
 * and makes no claim that one explains the other.
 */
export function DailyPatternChart({ data }: { data: DayPoint[] }) {
  const recorded = data.filter((d) => d.recorded).length;
  return (
    <div
      role="img"
      aria-label={`Reported exposure hours and number of reported symptoms per day over ${data.length} days, ${recorded} of which have an entry.`}
      className="h-72"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 4, right: -16, bottom: 0, left: -20 }}>
          <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
          <XAxis
            dataKey="date"
            tickFormatter={(v: string) => formatDay(v, "d MMM")}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
          />
          <YAxis yAxisId="hours" tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis yAxisId="symptoms" orientation="right" tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip {...TOOLTIP_STYLE} labelFormatter={(v) => formatDay(String(v), "EEE d MMM yyyy")} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
          <Bar yAxisId="hours" name="Reported exposure hours" dataKey="hours" fill={CHART_COLORS.exposure} radius={[3, 3, 0, 0]} maxBarSize={16} isAnimationActive={false} />
          <Line
            yAxisId="symptoms"
            name="Symptoms reported (count)"
            dataKey="symptomCount"
            stroke={CHART_COLORS.symptom}
            strokeWidth={2}
            dot={{ r: 2.5, fill: CHART_COLORS.symptom, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
