import { addDays, format, parseISO, startOfDay } from "date-fns";

export const DAY_FORMAT = "yyyy-MM-dd";

export function toDayKey(date: Date): string {
  return format(date, DAY_FORMAT);
}

export function fromDayKey(key: string): Date {
  return parseISO(key);
}

/** Day keys for the `count` days ending on `end` (inclusive), oldest first. */
export function lastDays(count: number, end: Date): string[] {
  const last = startOfDay(end);
  return Array.from({ length: count }, (_, i) => toDayKey(addDays(last, i - (count - 1))));
}

export function formatDay(key: string, pattern = "d MMM yyyy"): string {
  return format(fromDayKey(key), pattern);
}

export function formatDateTime(iso: string): string {
  return format(parseISO(iso), "d MMM yyyy, HH:mm");
}
