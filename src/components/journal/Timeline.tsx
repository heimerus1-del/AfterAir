import type { DayPoint } from "@/utils/journal";
import { formatDay } from "@/utils/dates";
import { cn } from "@/lib/utils";

/**
 * One cell per day. The top half shows a reported exposure, the bottom half a reported
 * symptom; empty cells are days with no entry. Selecting a cell opens that day.
 */
export function Timeline({
  days,
  selected,
  onSelect,
}: {
  days: DayPoint[];
  selected: string;
  onSelect: (date: string) => void;
}) {
  return (
    <div>
      <div className="overflow-x-auto pb-2">
        <ol className="flex min-w-max gap-1" aria-label="Journal timeline">
          {days.map((day) => {
            const first = day.date.endsWith("-01");
            const status = !day.recorded
              ? "no entry"
              : `${day.exposureCount > 0 ? "exposure reported" : "no exposure reported"}, ${
                  day.symptomCount > 0 ? "symptoms reported" : "no symptoms reported"
                }`;
            return (
              <li key={day.date} className="flex flex-col items-center gap-1">
                <span className="h-4 font-mono text-[0.625rem] text-muted-foreground">
                  {first || day === days[0] ? formatDay(day.date, "MMM") : ""}
                </span>
                <button
                  type="button"
                  onClick={() => onSelect(day.date)}
                  aria-label={`${formatDay(day.date, "EEEE d MMMM")}: ${status}`}
                  aria-pressed={day.date === selected}
                  className={cn(
                    "flex h-12 w-6 flex-col overflow-hidden rounded-md border transition-colors",
                    day.date === selected ? "border-navy ring-2 ring-navy/25" : "border-input hover:border-teal",
                    !day.recorded && "border-dashed bg-muted/60",
                  )}
                >
                  <span className={cn("flex-1", day.exposureCount > 0 && "bg-teal")} />
                  <span className={cn("flex-1", day.symptomCount > 0 && "bg-amber")} />
                </button>
                <span className="font-mono text-[0.625rem] text-muted-foreground">{formatDay(day.date, "d")}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-teal" aria-hidden="true" /> Exposure reported
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-amber" aria-hidden="true" /> Symptom reported
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm border border-dashed border-input bg-muted" aria-hidden="true" /> No entry
        </li>
      </ul>
    </div>
  );
}
