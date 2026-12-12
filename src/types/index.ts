/** Shared domain types for AfterAir. Everything here is worker-reported, never a clinical finding. */

export type WorkspaceId = "personal" | "demo";

export type AnswerValue = string | string[] | number;
export type Answers = Record<string, AnswerValue>;

export type StepId =
  | "occupation"
  | "animals"
  | "organic"
  | "pattern"
  | "ventilation"
  | "protection"
  | "symptoms"
  | "constraints";

export type ReportSection = "occupation" | "exposure" | "protection" | "symptoms" | "constraints";

export interface Option {
  value: string;
  label: string;
  /** Selecting this option clears every other option in a multi-select ("None of these"). */
  exclusive?: boolean;
}

export interface Question {
  id: string;
  step: StepId;
  section: ReportSection;
  kind: "single" | "multi" | "number" | "text";
  label: string;
  /** Short label used in summaries and the handover report. */
  short: string;
  help?: string;
  options?: Option[];
  unit?: string;
  max?: number;
  /** Optional questions are never listed as missing information. */
  optional?: boolean;
  showIf?: (answers: Answers) => boolean;
}

export interface StepDefinition {
  id: StepId;
  title: string;
  description: string;
  showIf?: (answers: Answers) => boolean;
}

export interface AssessmentState {
  answers: Answers;
  updatedAt: string | null;
  completedAt: string | null;
}

export type PpeUse = "all" | "part" | "none" | "not_needed";
export type WorkSetting = "indoors" | "outdoors" | "mixed";
/** Self-rated by the worker: 0 none, 1 mild, 2 moderate, 3 severe. */
export type SelfRating = 0 | 1 | 2 | 3;

export interface JournalEntry {
  id: string;
  /** Local calendar day, yyyy-MM-dd. One entry per day. */
  date: string;
  exposures: string[];
  hours: number | null;
  setting: WorkSetting | null;
  ppe: PpeUse | null;
  symptoms: string[];
  severity: SelfRating;
  notes: string;
  updatedAt: string;
}

export type JournalDraft = Omit<JournalEntry, "id" | "updatedAt">;

export type ActivityKind =
  | "assessment_updated"
  | "assessment_completed"
  | "journal_added"
  | "journal_edited"
  | "journal_deleted"
  | "report_exported";

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  at: string;
  detail: string;
}

export interface Profile {
  name: string;
  reportNote: string;
}

export interface Workspace {
  assessment: AssessmentState;
  journal: JournalEntry[];
  activity: ActivityItem[];
  profile: Profile;
}

export type EvidenceCategory = "headline" | "literature" | "guideline" | "solution";
export type VerificationStatus = "verified" | "pending" | "unverifiable";

export interface EvidenceEntry {
  id: string;
  category: EvidenceCategory;
  title: string;
  /** Publisher, journal, issuing body or product owner. */
  source: string;
  year: string;
  url: string;
  summary: string;
  /** Only used for the "existing solutions" category. */
  limitations: string;
  status: VerificationStatus;
  verifiedBy: string;
  verifiedOn: string;
  /** "seed" entries ship with the app; "team" entries were added on this device. */
  origin: "seed" | "team";
}

export interface AppState {
  version: 1;
  mode: WorkspaceId;
  workspaces: Record<WorkspaceId, Workspace>;
  evidence: EvidenceEntry[];
}

export type ConstraintTag =
  | "low_cost"
  | "no_employer_support"
  | "job_insecurity"
  | "limited_time"
  | "limited_care_access"
  | "low_control"
  | "language";

export type GuidanceCategoryId =
  | "dust_mould"
  | "ventilation"
  | "rpe"
  | "animals"
  | "practices"
  | "workplace"
  | "care";

export interface GuidanceSource {
  /** What kind of source should back this item. */
  sourceType: string;
  /** Exact reference, left empty until someone has checked it. */
  reference: string;
  status: VerificationStatus;
}

export interface GuidanceItem {
  id: string;
  category: GuidanceCategoryId;
  title: string;
  body: string;
  steps: string[];
  /** Constraints this item still works under. */
  worksWith: ConstraintTag[];
  /** Exposure sources (journal option ids) this item relates to; empty means general. */
  relatesTo: string[];
  source: GuidanceSource;
}
