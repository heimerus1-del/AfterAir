/** Shared Recharts styling so every chart reads as part of one product. */
export const CHART_COLORS = {
  exposure: "var(--teal)",
  symptom: "var(--amber)",
  ink: "var(--navy)",
  grid: "var(--border)",
  tick: "var(--muted-foreground)",
};

export const AXIS_TICK = { fill: CHART_COLORS.tick, fontSize: 12 };

export const TOOLTIP_STYLE = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    fontSize: 13,
    boxShadow: "var(--shadow-panel)",
  },
  labelStyle: { color: "var(--foreground)", fontWeight: 600, marginBottom: 2 },
  cursor: { fill: "var(--muted)" },
};
