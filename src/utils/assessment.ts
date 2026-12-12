import { QUESTIONS, STEPS } from "@/data/assessment-questions";
import type { Answers, AnswerValue, Question, ReportSection, StepDefinition, StepId } from "@/types";

export function isAnswered(value: AnswerValue | undefined): boolean {
  if (value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  return value.trim().length > 0;
}

/** Steps that apply to these answers, in order. */
export function visibleSteps(answers: Answers): StepDefinition[] {
  return STEPS.filter((step) => !step.showIf || step.showIf(answers));
}

/** Questions that apply to these answers: their step is visible and their own condition holds. */
export function visibleQuestions(answers: Answers, step?: StepId): Question[] {
  const stepIds = new Set(visibleSteps(answers).map((s) => s.id));
  return QUESTIONS.filter(
    (q) =>
      stepIds.has(q.step) &&
      (step === undefined || q.step === step) &&
      (!q.showIf || q.showIf(answers)),
  );
}

/** Questions that apply, are not optional, and have no answer yet. */
export function missingQuestions(answers: Answers, step?: StepId): Question[] {
  return visibleQuestions(answers, step).filter((q) => !q.optional && !isAnswered(answers[q.id]));
}

export interface Completion {
  answered: number;
  total: number;
  percent: number;
}

export function completion(answers: Answers): Completion {
  const required = visibleQuestions(answers).filter((q) => !q.optional);
  const answered = required.filter((q) => isAnswered(answers[q.id])).length;
  const total = required.length;
  return { answered, total, percent: total === 0 ? 0 : Math.round((answered / total) * 100) };
}

/**
 * Applies one answer. Multi-select "exclusive" options clear the rest, and answers to
 * questions that no longer apply are dropped so the record never holds stale follow-ups.
 */
export function applyAnswer(answers: Answers, question: Question, value: AnswerValue | null): Answers {
  const next: Answers = { ...answers };
  if (value === null || !isAnswered(value)) {
    delete next[question.id];
  } else if (question.kind === "multi" && Array.isArray(value)) {
    const exclusive = new Set((question.options ?? []).filter((o) => o.exclusive).map((o) => o.value));
    const previous = Array.isArray(answers[question.id]) ? (answers[question.id] as string[]) : [];
    const added = value.find((v) => !previous.includes(v));
    if (added !== undefined && exclusive.has(added)) next[question.id] = [added];
    else next[question.id] = value.filter((v) => !exclusive.has(v));
    if ((next[question.id] as string[]).length === 0) delete next[question.id];
  } else {
    next[question.id] = value;
  }
  return pruneHidden(next);
}

function pruneHidden(answers: Answers): Answers {
  let current = answers;
  // Removing one answer can hide further follow-ups, so repeat until stable.
  for (let pass = 0; pass < 5; pass++) {
    const visible = new Set(visibleQuestions(current).map((q) => q.id));
    const stale = Object.keys(current).filter((id) => !visible.has(id));
    if (stale.length === 0) return current;
    const next: Answers = { ...current };
    for (const id of stale) delete next[id];
    current = next;
  }
  return current;
}

/** Human-readable answer, or null when the question has no answer. */
export function formatAnswer(question: Question, value: AnswerValue | undefined): string | null {
  if (value === undefined || !isAnswered(value)) return null;
  const label = (v: string) => question.options?.find((o) => o.value === v)?.label ?? v;
  if (Array.isArray(value)) return value.map(label).join("; ");
  if (typeof value === "number") return question.unit ? `${value} ${question.unit}` : String(value);
  return question.kind === "single" ? label(value) : value.trim();
}

export interface AnsweredRow {
  id: string;
  label: string;
  value: string | null;
  optional: boolean;
}

/** Rows for one report section: every question that applies, answered or not. */
export function sectionRows(answers: Answers, section: ReportSection): AnsweredRow[] {
  return visibleQuestions(answers)
    .filter((q) => q.section === section)
    .map((q) => ({
      id: q.id,
      label: q.short,
      value: formatAnswer(q, answers[q.id]),
      optional: q.optional === true,
    }));
}

export function stepRows(answers: Answers, step: StepId): AnsweredRow[] {
  return visibleQuestions(answers, step).map((q) => ({
    id: q.id,
    label: q.short,
    value: formatAnswer(q, answers[q.id]),
    optional: q.optional === true,
  }));
}
