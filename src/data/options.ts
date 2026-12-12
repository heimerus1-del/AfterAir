import type { Option, PpeUse, SelfRating, WorkSetting } from "@/types";

/** Exposure sources a worker can log in the daily journal. */
export const EXPOSURE_SOURCES: Option[] = [
  { value: "hay_straw", label: "Hay or straw" },
  { value: "grain", label: "Stored grain" },
  { value: "silage", label: "Silage" },
  { value: "compost", label: "Compost or mushroom substrate" },
  { value: "feed", label: "Animal feed or meal" },
  { value: "poultry", label: "Poultry" },
  { value: "other_birds", label: "Pigeons or other birds" },
  { value: "livestock", label: "Livestock housing or bedding" },
  { value: "mould", label: "Visible mould or damp material" },
  { value: "other_dust", label: "Other organic dust" },
];

/** Symptoms a worker can report. Wording is plain and descriptive, never diagnostic. */
export const SYMPTOMS: Option[] = [
  { value: "cough", label: "Cough" },
  { value: "breathless", label: "Shortness of breath" },
  { value: "chest_tight", label: "Chest tightness" },
  { value: "wheeze", label: "Wheeze" },
  { value: "fever", label: "Fever or chills" },
  { value: "tired", label: "Unusual tiredness" },
  { value: "aches", label: "Muscle or body aches" },
  { value: "weight_loss", label: "Weight loss without trying" },
];

export const PPE_OPTIONS: { value: PpeUse; label: string }[] = [
  { value: "all", label: "Worn the whole time" },
  { value: "part", label: "Worn part of the time" },
  { value: "none", label: "Not worn" },
  { value: "not_needed", label: "No dusty work today" },
];

export const SETTING_OPTIONS: { value: WorkSetting; label: string }[] = [
  { value: "indoors", label: "Indoors or enclosed" },
  { value: "outdoors", label: "Outdoors" },
  { value: "mixed", label: "Both" },
];

export const SEVERITY_LABELS: Record<SelfRating, string> = {
  0: "None",
  1: "Mild",
  2: "Moderate",
  3: "Severe",
};

export function labelFor(options: readonly Option[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? value;
}
