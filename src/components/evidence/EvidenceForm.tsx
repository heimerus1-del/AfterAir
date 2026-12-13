import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { STATUS_LABELS } from "@/components/shared/StatusBadge";
import { EVIDENCE_CATEGORIES } from "@/data/evidence";
import type { EvidenceCategory, EvidenceEntry, VerificationStatus } from "@/types";
import { validateEvidence, type EvidenceErrors } from "@/utils/evidence";

const STATUSES: VerificationStatus[] = ["pending", "verified", "unverifiable"];

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

/** Add or edit an evidence entry. Validation rules live in utils/evidence. */
export function EvidenceForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: EvidenceEntry;
  onSave: (entry: EvidenceEntry) => void;
  onCancel: () => void;
}) {
  const [entry, setEntry] = useState(initial);
  const [errors, setErrors] = useState<EvidenceErrors>({});
  const set = (patch: Partial<EvidenceEntry>) => setEntry((e) => ({ ...e, ...patch }));

  const submit = () => {
    const found = validateEvidence(entry);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSave({
      ...entry,
      title: entry.title.trim(),
      source: entry.source.trim(),
      url: entry.url.trim(),
      year: entry.year.trim(),
      summary: entry.summary.trim(),
      limitations: entry.limitations.trim(),
      verifiedBy: entry.status === "verified" ? entry.verifiedBy.trim() : "",
      verifiedOn: entry.status === "verified" ? entry.verifiedOn || new Date().toISOString().slice(0, 10) : "",
    });
  };

  return (
    <form
      className="flex flex-col gap-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ev-category" label="Section">
          <Select value={entry.category} onValueChange={(v) => set({ category: v as EvidenceCategory })}>
            <SelectTrigger id="ev-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EVIDENCE_CATEGORIES.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="ev-status" label="Verification status">
          <Select value={entry.status} onValueChange={(v) => set({ status: v as VerificationStatus })}>
            <SelectTrigger id="ev-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field id="ev-title" label="Title" error={errors.title} hint="Exactly as published.">
        <Input id="ev-title" value={entry.title} maxLength={300} onChange={(e) => set({ title: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_7rem]">
        <Field id="ev-source" label="Publisher, journal or issuing body" error={errors.source}>
          <Input id="ev-source" value={entry.source} maxLength={200} onChange={(e) => set({ source: e.target.value })} />
        </Field>
        <Field id="ev-year" label="Year">
          <Input id="ev-year" inputMode="numeric" value={entry.year} maxLength={4} onChange={(e) => set({ year: e.target.value.replace(/\D/g, "") })} />
        </Field>
      </div>
      <Field id="ev-url" label="Link to the original" error={errors.url}>
        <Input id="ev-url" type="url" placeholder="https://" value={entry.url} maxLength={500} onChange={(e) => set({ url: e.target.value })} />
      </Field>
      <Field id="ev-summary" label="Summary" hint="Only what you have read in the original. No figures from memory.">
        <Textarea id="ev-summary" rows={3} value={entry.summary} maxLength={800} onChange={(e) => set({ summary: e.target.value })} />
      </Field>
      {entry.category === "solution" ? (
        <Field id="ev-limitations" label="Limitations for this group">
          <Textarea id="ev-limitations" rows={2} value={entry.limitations} maxLength={600} onChange={(e) => set({ limitations: e.target.value })} />
        </Field>
      ) : null}
      {entry.status === "verified" ? (
        <Field id="ev-verified-by" label="Checked against the original by" error={errors.verifiedBy}>
          <Input id="ev-verified-by" value={entry.verifiedBy} maxLength={80} onChange={(e) => set({ verifiedBy: e.target.value })} />
        </Field>
      ) : null}
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save entry</Button>
      </DialogFooter>
    </form>
  );
}
