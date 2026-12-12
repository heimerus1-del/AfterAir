import { EXPOSURE_SOURCES, SYMPTOMS, labelFor } from "@/data/options";
import type { JournalEntry } from "@/types";
import { lastDays } from "./dates";

export function sortEntries(entries: JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

export function entriesInRange(entries: JournalEntry[], days: number, end: Date): JournalEntry[] {
  const keys = new Set(lastDays(days, end));
  return entries.filter((e) => keys.has(e.date));
}

export interface JournalSummary {
  daysRecorded: number;
  daysWithExposure: number;
  daysWithSymptoms: number;
  /** Days where the worker reported both. A count of co-reports only; it says nothing about cause. */
  daysWithBoth: number;
  totalHours: number;
  daysWithoutProtection: number;
}

export function summarise(entries: JournalEntry[]): JournalSummary {
  let daysWithExposure = 0;
  let daysWithSymptoms = 0;
  let daysWithBoth = 0;
  let totalHours = 0;
  let daysWithoutProtection = 0;
  for (const e of entries) {
    const exposed = e.exposures.length > 0;
    const symptomatic = e.symptoms.length > 0;
    if (exposed) daysWithExposure++;
    if (symptomatic) daysWithSymptoms++;
    if (exposed && symptomatic) daysWithBoth++;
    if (exposed && e.ppe === "none") daysWithoutProtection++;
    totalHours += e.hours ?? 0;
  }
  return {
    daysRecorded: entries.length,
    daysWithExposure,
    daysWithSymptoms,
    daysWithBoth,
    totalHours: Math.round(totalHours * 10) / 10,
    daysWithoutProtection,
  };
}

export interface Frequency {
  id: string;
  label: string;
  days: number;
}

function frequency(
  entries: JournalEntry[],
  pick: (e: JournalEntry) => string[],
  options: typeof EXPOSURE_SOURCES,
): Frequency[] {
  const counts = new Map<string, number>();
  for (const e of entries) for (const id of pick(e)) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts.entries()]
    .map(([id, days]) => ({ id, label: labelFor(options, id), days }))
    .sort((a, b) => b.days - a.days || a.label.localeCompare(b.label));
}

/** Number of recorded days on which each exposure source was reported. */
export function exposureFrequency(entries: JournalEntry[]): Frequency[] {
  return frequency(entries, (e) => e.exposures, EXPOSURE_SOURCES);
}

/** Number of recorded days on which each symptom was reported. */
export function symptomFrequency(entries: JournalEntry[]): Frequency[] {
  return frequency(entries, (e) => e.symptoms, SYMPTOMS);
}

export interface DayPoint {
  date: string;
  recorded: boolean;
  hours: number;
  exposureCount: number;
  symptomCount: number;
  severity: number;
}

/** One point per calendar day in the window, including days with no entry. */
export function dailySeries(entries: JournalEntry[], days: number, end: Date): DayPoint[] {
  const byDate = new Map(entries.map((e) => [e.date, e]));
  return lastDays(days, end).map((date) => {
    const e = byDate.get(date);
    return {
      date,
      recorded: e !== undefined,
      hours: e?.hours ?? 0,
      exposureCount: e?.exposures.length ?? 0,
      symptomCount: e?.symptoms.length ?? 0,
      severity: e?.severity ?? 0,
    };
  });
}

export interface WeekPoint {
  label: string;
  exposureDays: number;
  symptomDays: number;
}

/** Groups the window into 7-day blocks ending on `end`, oldest first. */
export function weeklySeries(entries: JournalEntry[], weeks: number, end: Date): WeekPoint[] {
  const series = dailySeries(entries, weeks * 7, end);
  const out: WeekPoint[] = [];
  for (let w = 0; w < weeks; w++) {
    const block = series.slice(w * 7, w * 7 + 7);
    const first = block[0];
    if (!first) continue;
    out.push({
      label: first.date,
      exposureDays: block.filter((d) => d.exposureCount > 0).length,
      symptomDays: block.filter((d) => d.symptomCount > 0).length,
    });
  }
  return out;
}

/** Fields a journal entry leaves blank that a clinician may ask about. */
export function entryGaps(entry: JournalEntry): string[] {
  const gaps: string[] = [];
  if (entry.exposures.length > 0) {
    if (entry.hours === null) gaps.push("hours");
    if (entry.ppe === null) gaps.push("protection");
    if (entry.setting === null) gaps.push("setting");
  }
  return gaps;
}
