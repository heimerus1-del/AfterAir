import { CONSTRAINT_ANSWER_TAGS } from "@/data/guidance";
import { selected } from "@/data/assessment-questions";
import type { Answers, ConstraintTag, GuidanceItem } from "@/types";

/** Constraint tags implied by the worker's assessment answers. */
export function tagsFromAnswers(answers: Answers): ConstraintTag[] {
  const tags = new Set<ConstraintTag>();
  for (const value of selected(answers, "constraints")) {
    for (const tag of CONSTRAINT_ANSWER_TAGS[value] ?? []) tags.add(tag);
  }
  if (selected(answers, "ppe_barriers").includes("cost")) tags.add("low_cost");
  if (selected(answers, "ppe_barriers").includes("not_provided")) tags.add("no_employer_support");
  return [...tags];
}

export type Fit = "fits" | "partly" | "may_not_fit" | "general";

export interface RankedGuidance {
  item: GuidanceItem;
  fit: Fit;
  /** Active constraints this item still works under. */
  matched: ConstraintTag[];
  /** Active constraints that may make this item hard to act on. */
  unmet: ConstraintTag[];
}

/**
 * Orders guidance around the worker's constraints. Nothing is hidden: items that may be
 * hard to act on are moved down and labelled, so the worker still sees the full picture.
 */
export function rankGuidance(items: GuidanceItem[], active: ConstraintTag[]): RankedGuidance[] {
  const ranked = items.map((item): RankedGuidance => {
    if (active.length === 0) return { item, fit: "general", matched: [], unmet: [] };
    const matched = active.filter((t) => item.worksWith.includes(t));
    const unmet = active.filter((t) => !item.worksWith.includes(t));
    const fit: Fit = unmet.length === 0 ? "fits" : matched.length > 0 ? "partly" : "may_not_fit";
    return { item, fit, matched, unmet };
  });
  const order: Record<Fit, number> = { fits: 0, partly: 1, general: 1, may_not_fit: 2 };
  return ranked
    .map((r, index) => ({ r, index }))
    .sort((a, b) => order[a.r.fit] - order[b.r.fit] || b.r.matched.length - a.r.matched.length || a.index - b.index)
    .map(({ r }) => r);
}

const ASSESSMENT_SOURCE_MAP: Record<string, string> = {
  poultry: "poultry",
  pigeons: "other_birds",
  pet_birds: "other_birds",
  cattle: "livestock",
  pigs: "livestock",
  horses: "livestock",
  sheep_goats: "livestock",
  hay_straw: "hay_straw",
  grain: "grain",
  silage: "silage",
  compost: "compost",
  feed: "feed",
  mould: "mould",
  wood: "other_dust",
};

/** Exposure sources the worker has reported anywhere, as journal option ids. */
export function reportedSources(answers: Answers, journalExposures: string[]): string[] {
  const ids = new Set(journalExposures);
  for (const key of ["animal_contact", "organic_sources"]) {
    for (const value of selected(answers, key)) {
      const mapped = ASSESSMENT_SOURCE_MAP[value];
      if (mapped) ids.add(mapped);
    }
  }
  return [...ids];
}
