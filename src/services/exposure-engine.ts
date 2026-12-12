import type { Answers, JournalEntry } from "@/types";
import { exposureFrequency, summarise, symptomFrequency } from "@/utils/journal";

/**
 * Integration point for the independently developed exposure intelligence engine.
 *
 * The UI only talks to this interface. Until the real engine is registered, a local
 * adapter returns plain counts of what the worker reported. Any engine plugged in here
 * must keep to the same safety contract: describe reported records, never diagnose,
 * never output a disease probability or risk score.
 */
export interface EngineInput {
  answers: Answers;
  journal: JournalEntry[];
  /** Number of days the journal window covers. */
  windowDays: number;
}

export interface EngineObservation {
  id: string;
  statement: string;
  /** What the statement was counted from, so a reader can check it. */
  basis: string;
}

export interface EngineResult {
  engine: string;
  observations: EngineObservation[];
  limitations: string[];
}

export interface ExposureIntelligenceEngine {
  readonly name: string;
  analyse(input: EngineInput): Promise<EngineResult>;
}

export const ENGINE_LIMITATIONS = [
  "Counts of what was recorded. Days without an entry are unknown, not symptom-free.",
  "Seeing exposures and symptoms on the same days does not show that one caused the other.",
];

export const localDescriptiveEngine: ExposureIntelligenceEngine = {
  name: "Built-in descriptive summary",
  async analyse({ journal, windowDays }) {
    const s = summarise(journal);
    const observations: EngineObservation[] = [];
    const basis = `${s.daysRecorded} journal ${s.daysRecorded === 1 ? "entry" : "entries"} in the last ${windowDays} days`;
    if (s.daysRecorded > 0) {
      observations.push({
        id: "exposure-days",
        statement: `Exposure was reported on ${s.daysWithExposure} of ${s.daysRecorded} recorded days.`,
        basis,
      });
      observations.push({
        id: "symptom-days",
        statement: `Symptoms were reported on ${s.daysWithSymptoms} of ${s.daysRecorded} recorded days.`,
        basis,
      });
      const top = exposureFrequency(journal)[0];
      if (top) {
        observations.push({
          id: "top-exposure",
          statement: `Most often reported exposure: ${top.label.toLowerCase()} (${top.days} ${top.days === 1 ? "day" : "days"}).`,
          basis,
        });
      }
      const topSymptom = symptomFrequency(journal)[0];
      if (topSymptom) {
        observations.push({
          id: "top-symptom",
          statement: `Most often reported symptom: ${topSymptom.label.toLowerCase()} (${topSymptom.days} ${topSymptom.days === 1 ? "day" : "days"}).`,
          basis,
        });
      }
      if (s.daysWithoutProtection > 0) {
        observations.push({
          id: "no-protection",
          statement: `Breathing protection was recorded as not worn on ${s.daysWithoutProtection} exposure ${s.daysWithoutProtection === 1 ? "day" : "days"}.`,
          basis,
        });
      }
    }
    return { engine: this.name, observations, limitations: ENGINE_LIMITATIONS };
  },
};

let activeEngine: ExposureIntelligenceEngine = localDescriptiveEngine;

export function registerEngine(engine: ExposureIntelligenceEngine): void {
  activeEngine = engine;
}

export function getEngine(): ExposureIntelligenceEngine {
  return activeEngine;
}
