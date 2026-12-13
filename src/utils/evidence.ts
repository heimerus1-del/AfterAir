import type { EvidenceEntry } from "@/types";

export type EvidenceErrors = Partial<Record<"title" | "source" | "url" | "verifiedBy", string>>;

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * An entry can only be marked verified when it carries a link to the original and the
 * name of the person who checked it. Pending entries need only a title and a source.
 */
export function validateEvidence(entry: EvidenceEntry): EvidenceErrors {
  const errors: EvidenceErrors = {};
  if (entry.title.trim().length === 0) errors.title = "Add a title.";
  if (entry.source.trim().length === 0) errors.source = "Add the publisher, journal or issuing body.";
  const url = entry.url.trim();
  if (url.length > 0 && !isHttpUrl(url)) errors.url = "Enter a full link starting with http:// or https://.";
  if (entry.status === "verified") {
    if (url.length === 0) errors.url = "A verified entry needs a link to the original.";
    if (entry.verifiedBy.trim().length === 0) errors.verifiedBy = "Say who checked the original.";
  }
  return errors;
}
