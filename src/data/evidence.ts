import type { EvidenceCategory, EvidenceEntry } from "@/types";

/**
 * Seed entries for the Evidence Centre.
 *
 * Nothing here has been checked against an original publication, so every entry is
 * "pending". Entries either name a document the team intends to verify (no link, no
 * quoted findings) or are open slots that describe what still needs to be sourced.
 * Do not add findings, statistics, links or dates here without checking the source.
 */
const seed = (
  id: string,
  category: EvidenceCategory,
  title: string,
  source: string,
  summary: string,
  limitations = "",
): EvidenceEntry => ({
  id,
  category,
  title,
  source,
  year: "",
  url: "",
  summary,
  limitations,
  status: "pending",
  verifiedBy: "",
  verifiedOn: "",
  origin: "seed",
});

const TO_CONFIRM = "To be confirmed";

export const EVIDENCE_SEED: EvidenceEntry[] = [
  seed(
    "headline-slot-1",
    "headline",
    "Open slot: historical news coverage of lung illness among farm workers",
    TO_CONFIRM,
    "No headline has been added yet. Add the exact headline, publisher, publication date and an archive link, then mark it verified once the original has been read.",
  ),
  seed(
    "headline-slot-2",
    "headline",
    "Open slot: coverage of lung illness among bird keepers and poultry workers",
    TO_CONFIRM,
    "No headline has been added yet. Headlines are only listed with a publisher, date and link that someone on the team has opened.",
  ),
  seed(
    "headline-slot-3",
    "headline",
    "Open slot: recent coverage showing how attention moved on",
    TO_CONFIRM,
    "Reserved for coverage that supports the project's framing: the headlines fade while exposure continues. To be sourced.",
  ),
  seed(
    "lit-campbell",
    "literature",
    "Early clinical description of acute symptoms following work with hay (J. M. Campbell)",
    "British Medical Journal — details to be confirmed",
    "Listed for verification as an early description of illness after handling hay. Exact title, year, volume and pages have not been checked against the original.",
  ),
  seed(
    "lit-slot-exposure",
    "literature",
    "Open slot: review of occupational and environmental exposures linked to hypersensitivity pneumonitis",
    TO_CONFIRM,
    "A peer-reviewed review article is needed here. No article has been selected or read yet.",
  ),
  seed(
    "lit-slot-history",
    "literature",
    "Open slot: study of how exposure histories are taken in clinical practice",
    TO_CONFIRM,
    "Needed to support the handover report. No article has been selected or read yet.",
  ),
  seed(
    "guide-ats-hp",
    "guideline",
    "Diagnosis of Hypersensitivity Pneumonitis in Adults: an official ATS/JRS/ALAT clinical practice guideline",
    "American Thoracic Society, Japanese Respiratory Society, Asociación Latinoamericana de Tórax",
    "Listed for verification. Publication year, journal reference and link have not been checked, and no recommendation from it is quoted in this app.",
  ),
  seed(
    "guide-chest-hp",
    "guideline",
    "Diagnosis and Evaluation of Hypersensitivity Pneumonitis: CHEST guideline and expert panel report",
    "American College of Chest Physicians (CHEST)",
    "Listed for verification. Publication year, journal reference and link have not been checked, and no recommendation from it is quoted in this app.",
  ),
  seed(
    "guide-ipf-ppf",
    "guideline",
    "Idiopathic Pulmonary Fibrosis (an update) and Progressive Pulmonary Fibrosis in Adults: an official ATS/ERS/JRS/ALAT clinical practice guideline",
    "American Thoracic Society, European Respiratory Society, Japanese Respiratory Society, Asociación Latinoamericana de Tórax",
    "Listed for verification. Publication year, journal reference and link have not been checked, and no recommendation from it is quoted in this app.",
  ),
  seed(
    "guide-slot-regulator",
    "guideline",
    "Open slot: national occupational safety guidance on agricultural dust and mould",
    TO_CONFIRM,
    "The prevention guidance in this app needs a named regulator or standards-body document behind each item. None has been attached yet.",
  ),
  seed(
    "sol-symptom-apps",
    "solution",
    "General-purpose symptom tracking apps",
    "Product category — team assessment",
    "Let people log how they feel over time.",
    "Team assessment, not yet backed by a reviewed comparison: these tools generally do not ask about agricultural tasks, materials handled or protective equipment.",
  ),
  seed(
    "sol-paper-questionnaires",
    "solution",
    "Paper exposure questionnaires used in clinics",
    "Practice category — team assessment",
    "Structured questions a clinician or nurse asks about work and home exposures.",
    "Team assessment, not yet backed by a reviewed comparison: completed during the visit, they depend on recall and on appointment time being available.",
  ),
  seed(
    "sol-safety-leaflets",
    "solution",
    "Farm safety leaflets and training materials",
    "Practice category — team assessment",
    "Printed or online guidance on dust, mould and breathing protection.",
    "Team assessment, not yet backed by a reviewed comparison: usually general rather than matched to a worker's finances, employer support or control over tasks.",
  ),
  seed(
    "sol-workplace-monitoring",
    "solution",
    "Workplace air monitoring equipment",
    "Product category — team assessment",
    "Instruments that measure dust levels in a workplace.",
    "Team assessment, not yet backed by a reviewed comparison: needs hardware and budget, which are outside this project's constraints, and does not capture the worker's own history.",
  ),
];

export const EVIDENCE_CATEGORIES: {
  id: EvidenceCategory;
  title: string;
  singular: string;
  description: string;
}[] = [
  {
    id: "headline",
    title: "Headline archive",
    singular: "headline",
    description:
      "Historical news coverage of respiratory illness in agricultural work. A headline is listed only with its publisher, date and a link someone has opened.",
  },
  {
    id: "literature",
    title: "Scientific literature",
    singular: "paper",
    description: "Peer-reviewed articles the project draws on. Findings are not summarised until the article has been read.",
  },
  {
    id: "guideline",
    title: "Clinical guidelines",
    singular: "guideline",
    description: "Professional society and regulator guidance relevant to exposure history and occupational hygiene.",
  },
  {
    id: "solution",
    title: "Existing solutions",
    singular: "solution",
    description: "What already exists for workers and clinicians, and where each falls short for this group.",
  },
];
