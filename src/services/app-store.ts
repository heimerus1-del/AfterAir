import { EVIDENCE_SEED } from "@/data/evidence";
import { createDemoWorkspace } from "@/data/demo";
import type {
  ActivityItem,
  ActivityKind,
  AnswerValue,
  AppState,
  EvidenceEntry,
  JournalDraft,
  JournalEntry,
  Profile,
  Question,
  Workspace,
  WorkspaceId,
} from "@/types";
import { applyAnswer } from "@/utils/assessment";
import { newId } from "@/utils/download";
import { readJson, writeJson } from "./storage";

export const STORAGE_KEY = "afterair:v1";
const MAX_ACTIVITY = 40;

export function emptyWorkspace(): Workspace {
  return {
    assessment: { answers: {}, updatedAt: null, completedAt: null },
    journal: [],
    activity: [],
    profile: { name: "", reportNote: "" },
  };
}

/** What the server renders and what the browser shows until saved data has been read. */
export const SERVER_STATE: AppState = {
  version: 1,
  mode: "personal",
  workspaces: { personal: emptyWorkspace(), demo: emptyWorkspace() },
  evidence: EVIDENCE_SEED,
};

function isWorkspace(value: unknown): value is Workspace {
  if (typeof value !== "object" || value === null) return false;
  const w = value as Partial<Workspace>;
  return (
    typeof w.assessment === "object" &&
    w.assessment !== null &&
    typeof w.assessment.answers === "object" &&
    Array.isArray(w.journal) &&
    Array.isArray(w.activity) &&
    typeof w.profile === "object" &&
    w.profile !== null
  );
}

/** Saved evidence wins; seed entries that are not saved yet are appended. */
function mergeEvidence(saved: EvidenceEntry[] | undefined): EvidenceEntry[] {
  if (!Array.isArray(saved)) return EVIDENCE_SEED;
  const ids = new Set(saved.map((e) => e.id));
  return [...saved, ...EVIDENCE_SEED.filter((e) => !ids.has(e.id))];
}

export function loadState(now: Date): AppState {
  const saved = readJson<Partial<AppState>>(STORAGE_KEY);
  const personal = saved?.workspaces?.personal;
  const demo = saved?.workspaces?.demo;
  return {
    version: 1,
    mode: saved?.mode === "demo" ? "demo" : "personal",
    workspaces: {
      personal: isWorkspace(personal) ? personal : emptyWorkspace(),
      demo: isWorkspace(demo) && demo.journal.length > 0 ? demo : createDemoWorkspace(now),
    },
    evidence: mergeEvidence(saved?.evidence),
  };
}

let cache: AppState | null = null;
let lastWriteOk = true;
const listeners = new Set<() => void>();

export function getState(): AppState {
  if (cache === null) cache = loadState(new Date());
  return cache;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** False when the last save was refused by the browser, so the UI can warn the worker. */
export function wasLastSaveStored(): boolean {
  return lastWriteOk;
}

function setState(update: (state: AppState) => AppState): void {
  cache = update(getState());
  lastWriteOk = writeJson(STORAGE_KEY, cache);
  for (const listener of listeners) listener();
}

function updateActive(update: (workspace: Workspace) => Workspace): void {
  setState((state) => ({
    ...state,
    workspaces: { ...state.workspaces, [state.mode]: update(state.workspaces[state.mode]) },
  }));
}

function withActivity(activity: ActivityItem[], kind: ActivityKind, detail = ""): ActivityItem[] {
  const at = new Date().toISOString();
  const latest = activity[0];
  // Collapse a run of assessment edits on the same day into one line.
  if (
    kind === "assessment_updated" &&
    latest?.kind === "assessment_updated" &&
    latest.at.slice(0, 10) === at.slice(0, 10)
  ) {
    return [{ ...latest, at }, ...activity.slice(1)];
  }
  return [{ id: newId(), kind, at, detail }, ...activity].slice(0, MAX_ACTIVITY);
}

export const actions = {
  setMode(mode: WorkspaceId): void {
    setState((state) => ({ ...state, mode }));
  },

  answerQuestion(question: Question, value: AnswerValue | null): void {
    updateActive((w) => ({
      ...w,
      assessment: {
        ...w.assessment,
        answers: applyAnswer(w.assessment.answers, question, value),
        updatedAt: new Date().toISOString(),
      },
      activity: withActivity(w.activity, "assessment_updated"),
    }));
  },

  completeAssessment(): void {
    updateActive((w) => {
      const now = new Date().toISOString();
      return {
        ...w,
        assessment: { ...w.assessment, updatedAt: now, completedAt: now },
        activity: withActivity(w.activity, "assessment_completed"),
      };
    });
  },

  resetAssessment(): void {
    updateActive((w) => ({
      ...w,
      assessment: { answers: {}, updatedAt: null, completedAt: null },
    }));
  },

  /** One entry per day: saving a date that already has an entry replaces it. */
  saveEntry(draft: JournalDraft): "added" | "edited" {
    const existing = getState().workspaces[getState().mode].journal.find((e) => e.date === draft.date);
    const entry: JournalEntry = {
      ...draft,
      id: existing?.id ?? newId(),
      updatedAt: new Date().toISOString(),
    };
    updateActive((w) => ({
      ...w,
      journal: [...w.journal.filter((e) => e.date !== draft.date), entry],
      activity: withActivity(w.activity, existing ? "journal_edited" : "journal_added", draft.date),
    }));
    return existing ? "edited" : "added";
  },

  deleteEntry(id: string): void {
    updateActive((w) => {
      const entry = w.journal.find((e) => e.id === id);
      if (!entry) return w;
      return {
        ...w,
        journal: w.journal.filter((e) => e.id !== id),
        activity: withActivity(w.activity, "journal_deleted", entry.date),
      };
    });
  },

  updateProfile(patch: Partial<Profile>): void {
    updateActive((w) => ({ ...w, profile: { ...w.profile, ...patch } }));
  },

  logReportExport(format: string): void {
    updateActive((w) => ({ ...w, activity: withActivity(w.activity, "report_exported", format) }));
  },

  resetDemo(): void {
    setState((state) => ({
      ...state,
      workspaces: { ...state.workspaces, demo: createDemoWorkspace(new Date()) },
    }));
  },

  erasePersonal(): void {
    setState((state) => ({
      ...state,
      workspaces: { ...state.workspaces, personal: emptyWorkspace() },
    }));
  },

  saveEvidence(entry: EvidenceEntry): void {
    setState((state) => ({
      ...state,
      evidence: state.evidence.some((e) => e.id === entry.id)
        ? state.evidence.map((e) => (e.id === entry.id ? entry : e))
        : [...state.evidence, entry],
    }));
  },

  /** Only entries added on this device can be removed; seed entries stay as open slots. */
  deleteEvidence(id: string): void {
    setState((state) => ({
      ...state,
      evidence: state.evidence.filter((e) => e.id !== id || e.origin === "seed"),
    }));
  },
};

/** Test helper: forget the in-memory copy so the next read comes from storage. */
export function resetStoreCache(): void {
  cache = null;
}
