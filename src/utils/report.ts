import { hasAnyExposure, hasSymptoms, selected } from "@/data/assessment-questions";
import { SEVERITY_LABELS, EXPOSURE_SOURCES, SYMPTOMS, PPE_OPTIONS, labelFor } from "@/data/options";
import type { Answers, JournalEntry, Workspace } from "@/types";
import { sectionRows, type AnsweredRow } from "./assessment";
import { formatDay, lastDays } from "./dates";
import {
  entriesInRange,
  exposureFrequency,
  sortEntries,
  summarise,
  symptomFrequency,
  type Frequency,
  type JournalSummary,
} from "./journal";
import { missingInformation, type MissingItem } from "./missing";

export const REPORT_DISCLAIMER =
  "This report was prepared by the worker using AfterAir. It contains self-reported exposures and symptoms only. It contains no clinical findings, test results or diagnosis, and it is not a medical assessment.";

export interface ReportModel {
  generatedOn: string;
  isDemo: boolean;
  name: string;
  note: string;
  periodDays: number;
  periodStart: string;
  periodEnd: string;
  assessmentUpdated: string | null;
  occupation: AnsweredRow[];
  exposure: AnsweredRow[];
  protection: AnsweredRow[];
  symptoms: AnsweredRow[];
  constraints: AnsweredRow[];
  journalSummary: JournalSummary;
  exposureFrequency: Frequency[];
  symptomFrequency: Frequency[];
  entries: JournalEntry[];
  missing: MissingItem[];
  questions: string[];
}

/**
 * Questions the worker may want to raise. They are prompts for a conversation and are
 * worded so that the healthcare professional, not the app, draws any conclusion.
 */
export function questionsToDiscuss(answers: Answers, summary: JournalSummary): string[] {
  const questions: string[] = [];
  if (hasAnyExposure(answers) || summary.daysWithExposure > 0) {
    questions.push("Here is what I work with and how often. Is there anything about my work you would like to know more about?");
  }
  if (hasSymptoms(answers) || summary.daysWithSymptoms > 0) {
    questions.push("I have been noticing the symptoms listed here. What do you make of them, and what would you want to check?");
  }
  if (answers["symptom_away"] === "better") {
    questions.push("My symptoms seem better when I am away from work. Is that something you would want to look into?");
  }
  if (answers["symptom_away"] === "same" || answers["symptom_away"] === "worse") {
    questions.push("My symptoms do not ease when I am away from work. Does that change what you would consider?");
  }
  if (answers["birds_at_home"] === "yes") {
    questions.push("I keep birds or use feather bedding at home. Is that relevant alongside my work?");
  }
  if (answers["ppe_use"] === "never" || answers["ppe_use"] === "rarely" || summary.daysWithoutProtection > 0) {
    questions.push("I often work without breathing protection. Who could advise me on what is suitable for my tasks?");
  }
  if (selected(answers, "constraints").some((c) => c === "no_time_off" || c === "clinic_far" || c === "care_cost")) {
    questions.push("Getting to appointments is difficult for me. Can follow-up be arranged in a way that fits around that?");
  }
  if (selected(answers, "constraints").some((c) => c === "job_fear" || c === "no_control")) {
    questions.push("I have little control over my work conditions. Is there an occupational health service or adviser I can be pointed to?");
  }
  questions.push("Are there any tests or referrals you would consider, and what would they involve?");
  questions.push("What changes should make me come back sooner?");
  questions.push("Is there information missing from this report that would help you?");
  return questions;
}

export function buildReport(workspace: Workspace, isDemo: boolean, today: Date, periodDays: number): ReportModel {
  const { answers } = workspace.assessment;
  const inRange = sortEntries(entriesInRange(workspace.journal, periodDays, today));
  const summary = summarise(inRange);
  const days = lastDays(periodDays, today);
  return {
    generatedOn: today.toISOString(),
    isDemo,
    name: workspace.profile.name.trim(),
    note: workspace.profile.reportNote.trim(),
    periodDays,
    periodStart: days[0] ?? "",
    periodEnd: days[days.length - 1] ?? "",
    assessmentUpdated: workspace.assessment.updatedAt,
    occupation: sectionRows(answers, "occupation"),
    exposure: sectionRows(answers, "exposure"),
    protection: sectionRows(answers, "protection"),
    symptoms: sectionRows(answers, "symptoms"),
    constraints: sectionRows(answers, "constraints"),
    journalSummary: summary,
    exposureFrequency: exposureFrequency(inRange),
    symptomFrequency: symptomFrequency(inRange),
    entries: inRange,
    missing: missingInformation(workspace, today),
    questions: questionsToDiscuss(answers, summary),
  };
}

export function describeEntry(entry: JournalEntry): { exposures: string; symptoms: string; protection: string } {
  return {
    exposures:
      entry.exposures.length === 0
        ? "None reported"
        : entry.exposures.map((id) => labelFor(EXPOSURE_SOURCES, id)).join(", ") +
          (entry.hours !== null && entry.hours > 0 ? ` (${entry.hours} h)` : ""),
    symptoms:
      entry.symptoms.length === 0
        ? "None reported"
        : `${entry.symptoms.map((id) => labelFor(SYMPTOMS, id)).join(", ")} — self-rated ${SEVERITY_LABELS[entry.severity].toLowerCase()}`,
    protection: entry.ppe === null ? "Not recorded" : (PPE_OPTIONS.find((o) => o.value === entry.ppe)?.label ?? ""),
  };
}

/** Plain-text version of the report for export. */
export function reportToText(report: ReportModel): string {
  const lines: string[] = [];
  const heading = (title: string) => lines.push("", title.toUpperCase(), "-".repeat(title.length));
  const rows = (items: AnsweredRow[]) => {
    if (items.length === 0) lines.push("Not recorded.");
    for (const row of items) {
      if (row.value === null && row.optional) continue;
      lines.push(`${row.label}: ${row.value ?? "Not recorded"}`);
    }
  };

  lines.push("AFTERAIR — CLINICAL HANDOVER REPORT (WORKER-REPORTED)");
  if (report.isDemo) lines.push("*** SYNTHETIC DEMONSTRATION DATA — NOT A REAL PERSON ***");
  lines.push(`Prepared: ${formatDay(report.generatedOn.slice(0, 10))}`);
  lines.push(`Name: ${report.name || "Not provided"}`);
  lines.push(`Journal period: ${formatDay(report.periodStart)} to ${formatDay(report.periodEnd)} (${report.periodDays} days)`);
  lines.push("", REPORT_DISCLAIMER);

  heading("Occupational history");
  rows(report.occupation);
  heading("Reported exposures");
  rows(report.exposure);
  heading("Protective equipment");
  rows(report.protection);
  heading("Reported symptoms");
  rows(report.symptoms);
  heading("Workplace and financial constraints");
  rows(report.constraints);

  heading("Journal summary");
  const s = report.journalSummary;
  lines.push(`Days recorded: ${s.daysRecorded} of ${report.periodDays}`);
  lines.push(`Days with a reported exposure: ${s.daysWithExposure}`);
  lines.push(`Days with a reported symptom: ${s.daysWithSymptoms}`);
  lines.push(`Days with both reported: ${s.daysWithBoth} (co-reporting only; does not indicate cause)`);
  lines.push(`Reported exposure hours: ${s.totalHours}`);
  for (const f of report.exposureFrequency) lines.push(`  Exposure - ${f.label}: ${f.days} day(s)`);
  for (const f of report.symptomFrequency) lines.push(`  Symptom - ${f.label}: ${f.days} day(s)`);

  heading("Journal entries");
  if (report.entries.length === 0) lines.push("No entries in this period.");
  for (const entry of report.entries) {
    const d = describeEntry(entry);
    lines.push(`${formatDay(entry.date)} | Exposures: ${d.exposures} | Protection: ${d.protection} | Symptoms: ${d.symptoms}${entry.notes ? ` | Notes: ${entry.notes}` : ""}`);
  }

  heading("Missing information");
  if (report.missing.length === 0) lines.push("No gaps identified in the worker's records.");
  for (const item of report.missing) lines.push(`- ${item.label}${item.detail ? ` (${item.detail})` : ""}`);

  heading("Questions to discuss with a healthcare professional");
  report.questions.forEach((q, i) => lines.push(`${i + 1}. ${q}`));

  if (report.note) {
    heading("Worker's own note");
    lines.push(report.note);
  }
  lines.push("");
  return lines.join("\n");
}
