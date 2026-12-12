import { STEPS } from "@/data/assessment-questions";
import type { StepId, Workspace } from "@/types";
import { missingQuestions } from "./assessment";
import { entriesInRange, entryGaps } from "./journal";

export interface MissingItem {
  id: string;
  label: string;
  detail: string;
  target: "assessment" | "journal";
  step?: StepId;
}

/** Everything a clinician may ask about that the records do not yet cover. */
export function missingInformation(workspace: Workspace, today: Date): MissingItem[] {
  const items: MissingItem[] = [];
  const { answers } = workspace.assessment;

  if (Object.keys(answers).length === 0) {
    items.push({
      id: "assessment-not-started",
      label: "Exposure assessment not started",
      detail: "Occupation, exposures, protection, symptoms and constraints are all unrecorded.",
      target: "assessment",
    });
  } else {
    const missing = missingQuestions(answers);
    for (const step of STEPS) {
      const inStep = missing.filter((q) => q.step === step.id);
      if (inStep.length === 0) continue;
      items.push({
        id: `assessment-${step.id}`,
        label: `${step.title}: ${inStep.length} unanswered`,
        detail: inStep.map((q) => q.short).join(", "),
        target: "assessment",
        step: step.id,
      });
    }
  }

  if (workspace.journal.length === 0) {
    items.push({
      id: "journal-empty",
      label: "No journal entries yet",
      detail: "Daily entries show how reported exposures and symptoms change over time.",
      target: "journal",
    });
  } else {
    if (entriesInRange(workspace.journal, 7, today).length === 0) {
      items.push({
        id: "journal-stale",
        label: "No journal entry in the last 7 days",
        detail: "Recent days are unrecorded.",
        target: "journal",
      });
    }
    const recent = entriesInRange(workspace.journal, 30, today);
    const count = (gap: string) => recent.filter((e) => entryGaps(e).includes(gap)).length;
    const hours = count("hours");
    const protection = count("protection");
    if (hours > 0) {
      items.push({
        id: "journal-hours",
        label: `Exposure hours missing on ${hours} ${hours === 1 ? "entry" : "entries"}`,
        detail: "Entries from the last 30 days with an exposure but no duration.",
        target: "journal",
      });
    }
    if (protection > 0) {
      items.push({
        id: "journal-protection",
        label: `Protection not recorded on ${protection} ${protection === 1 ? "entry" : "entries"}`,
        detail: "Entries from the last 30 days with an exposure but no note on breathing protection.",
        target: "journal",
      });
    }
  }
  return items;
}
