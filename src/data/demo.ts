import { addDays, startOfDay } from "date-fns";
import type { ActivityItem, Answers, JournalEntry, SelfRating, Workspace } from "@/types";
import { toDayKey } from "@/utils/dates";

/**
 * Synthetic demonstration data. It describes no real person and is not derived from any
 * dataset. Values are generated from a fixed seed so the demo looks the same on every device.
 */
export const DEMO_PROFILE_NAME = "Demo worker (synthetic)";

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DEMO_ANSWERS: Answers = {
  occupation: "poultry",
  employment: "seasonal",
  years_in_work: 11,
  previous_dusty_work: "yes",
  previous_work_detail: "Grain store work for about four seasons",
  animal_contact: ["poultry"],
  bird_tasks: ["droppings", "litter", "eggs"],
  bird_housing: "enclosed",
  birds_at_home: "no",
  organic_sources: ["hay_straw", "grain", "feed"],
  mouldy_material: "sometimes",
  dust_clouds: "most_days",
  confined_storage: "yes",
  exposure_years: 11,
  exposure_days: "4-5",
  exposure_hours: "4-6",
  seasonality: "seasonal",
  season_detail: "Busiest from late summer into winter",
  work_location: "indoors",
  ventilation_type: "mechanical",
  ventilation_working: "sometimes",
  air_quality_view: "usually_dusty",
  ppe_use: "sometimes",
  ppe_type: ["basic_mask"],
  ppe_barriers: ["not_provided", "uncomfortable"],
  symptoms: ["cough", "breathless", "tired"],
  symptom_duration: "1-6m",
  symptom_timing: "hours_after",
  symptom_away: "better",
  seen_clinician: "planning",
  smoking: "never",
  constraints: ["no_employer_ppe", "no_time_off", "job_fear"],
  preferred_support: ["self_steps", "clinic_prep"],
  // Deliberately unanswered so the demo shows missing-information indicators:
  // water_systems, recent_change, ppe_training.
};

const DEMO_NOTES = [
  "Cleaned out shed 2. Fans were off for most of the morning.",
  "Moved feed bags, short job.",
  "Litter change in the main shed.",
  "Bedding down with straw; a few bales looked damp.",
  "Grain store sweep-out.",
  "Egg collection only.",
  "",
  "",
];

export function createDemoWorkspace(today: Date): Workspace {
  const random = seededRandom(20240917);
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
  const end = startOfDay(today);
  const journal: JournalEntry[] = [];

  for (let offset = 41; offset >= 0; offset--) {
    const day = addDays(end, -offset);
    const weekday = day.getDay();
    // Leave gaps: no entries on most Sundays and on a random scatter of other days.
    if ((weekday === 0 && random() < 0.8) || random() < 0.22) continue;

    const restDay = weekday === 6 && random() < 0.6;
    const exposures: string[] = [];
    if (!restDay) {
      exposures.push("poultry");
      if (random() < 0.45) exposures.push("feed");
      if (random() < 0.35) exposures.push("hay_straw");
      if (random() < 0.2) exposures.push("grain");
      if (random() < 0.12) exposures.push("mould");
    }
    const exposed = exposures.length > 0;
    const symptoms: string[] = [];
    if (random() < (exposed ? 0.5 : 0.2)) symptoms.push("cough");
    if (random() < (exposed ? 0.25 : 0.08)) symptoms.push("breathless");
    if (random() < 0.2) symptoms.push("tired");
    if (random() < 0.06) symptoms.push("chest_tight");
    const severity: SelfRating =
      symptoms.length === 0 ? 0 : symptoms.length >= 3 ? 2 : random() < 0.75 ? 1 : 2;
    // Some entries leave hours or protection blank, as real records do.
    const leaveGap = exposed && random() < 0.15;
    const at = new Date(day);
    at.setHours(19, Math.floor(random() * 50), 0, 0);

    journal.push({
      id: `demo-${toDayKey(day)}`,
      date: toDayKey(day),
      exposures,
      hours: exposed && !leaveGap ? Math.round((2 + random() * 5) * 2) / 2 : exposed ? null : 0,
      setting: exposed ? (random() < 0.8 ? "indoors" : "mixed") : null,
      ppe: !exposed ? "not_needed" : leaveGap ? null : pick(["none", "none", "part", "part", "all"] as const),
      symptoms,
      severity,
      notes: exposed ? pick(DEMO_NOTES) : "",
      updatedAt: at.toISOString(),
    });
  }

  const assessedAt = addDays(end, -40);
  assessedAt.setHours(18, 20, 0, 0);
  const activity: ActivityItem[] = [
    ...journal
      .slice(-6)
      .reverse()
      .map((entry) => ({
        id: `demo-activity-${entry.date}`,
        kind: "journal_added" as const,
        at: entry.updatedAt,
        detail: entry.date,
      })),
    {
      id: "demo-activity-assessment",
      kind: "assessment_completed",
      at: assessedAt.toISOString(),
      detail: "",
    },
  ];

  return {
    assessment: {
      answers: DEMO_ANSWERS,
      updatedAt: assessedAt.toISOString(),
      completedAt: assessedAt.toISOString(),
    },
    journal,
    activity,
    profile: { name: DEMO_PROFILE_NAME, reportNote: "" },
  };
}
