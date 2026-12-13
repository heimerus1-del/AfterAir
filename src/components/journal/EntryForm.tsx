import { format } from "date-fns";
import { CalendarIcon, Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { OptionGroup } from "@/components/shared/OptionGroup";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { EXPOSURE_SOURCES, PPE_OPTIONS, SETTING_OPTIONS, SEVERITY_LABELS, SYMPTOMS } from "@/data/options";
import { actions } from "@/services/app-store";
import type { JournalDraft, JournalEntry, PpeUse, SelfRating, WorkSetting } from "@/types";
import { fromDayKey, toDayKey } from "@/utils/dates";

function draftFor(date: string, entry: JournalEntry | undefined): JournalDraft {
  return entry
    ? {
        date: entry.date,
        exposures: entry.exposures,
        hours: entry.hours,
        setting: entry.setting,
        ppe: entry.ppe,
        symptoms: entry.symptoms,
        severity: entry.severity,
        notes: entry.notes,
      }
    : { date, exposures: [], hours: null, setting: null, ppe: null, symptoms: [], severity: 0, notes: "" };
}

const SEVERITY_OPTIONS = ([1, 2, 3] as const).map((v) => ({ value: String(v), label: SEVERITY_LABELS[v] }));

/**
 * Daily entry form. Picking a date that already has an entry loads it for editing,
 * so there is always exactly one record per day.
 */
export function EntryForm({
  date,
  entries,
  today,
  onDateChange,
}: {
  date: string;
  entries: JournalEntry[];
  today: Date;
  onDateChange: (date: string) => void;
}) {
  const existing = entries.find((e) => e.date === date);
  const [draft, setDraft] = useState<JournalDraft>(() => draftFor(date, existing));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [hoursText, setHoursText] = useState(existing?.hours != null ? String(existing.hours) : "");

  // Reload the form whenever another day is chosen or the saved entry for this day changes.
  const existingStamp = existing?.updatedAt ?? "";
  useEffect(() => {
    const entry = entries.find((e) => e.date === date);
    setDraft(draftFor(date, entry));
    setHoursText(entry?.hours != null ? String(entry.hours) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, existingStamp]);

  const update = (patch: Partial<JournalDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const hasExposure = draft.exposures.length > 0;
  const hasSymptoms = draft.symptoms.length > 0;
  const hoursNumber = hoursText.trim() === "" ? null : Number(hoursText);
  const hoursInvalid = hoursNumber !== null && (!Number.isFinite(hoursNumber) || hoursNumber < 0 || hoursNumber > 24);

  const save = () => {
    if (hoursInvalid) {
      toast.error("Hours must be between 0 and 24");
      return;
    }
    const result = actions.saveEntry({
      ...draft,
      hours: hasExposure ? hoursNumber : 0,
      setting: hasExposure ? draft.setting : null,
      ppe: hasExposure ? draft.ppe : "not_needed",
      severity: hasSymptoms ? (draft.severity === 0 ? 1 : draft.severity) : 0,
      notes: draft.notes.trim(),
    });
    toast.success(result === "added" ? "Entry saved" : "Entry updated", {
      description: format(fromDayKey(draft.date), "EEEE d MMMM yyyy"),
    });
  };

  return (
    <form
      className="flex flex-col gap-7"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="flex flex-col gap-2">
        <span id="entry-date-label" className="font-medium">
          Date
        </span>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              aria-labelledby="entry-date-label entry-date-value"
              className="h-11 justify-start gap-2 bg-card font-normal"
            >
              <CalendarIcon className="text-muted-foreground" />
              <span id="entry-date-value">{format(fromDayKey(date), "EEEE d MMMM yyyy")}</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={fromDayKey(date)}
              defaultMonth={fromDayKey(date)}
              disabled={{ after: today }}
              modifiers={{ recorded: entries.map((e) => fromDayKey(e.date)) }}
              modifiersClassNames={{ recorded: "font-semibold underline decoration-teal decoration-2 underline-offset-4" }}
              onSelect={(day) => {
                if (!day) return;
                onDateChange(toDayKey(day));
                setCalendarOpen(false);
              }}
            />
            <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">Underlined days already have an entry.</p>
          </PopoverContent>
        </Popover>
        {existing ? (
          <p className="text-sm text-teal-ink">This day already has an entry. Saving will update it.</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <p id="entry-exposures" className="font-medium">
            What were you exposed to?
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Leave empty for a day with no dusty work.</p>
        </div>
        <OptionGroup
          kind="multi"
          options={EXPOSURE_SOURCES}
          labelledBy="entry-exposures"
          value={draft.exposures}
          onChange={(exposures) => update({ exposures })}
        />
      </div>

      {hasExposure ? (
        <div className="grid gap-7 rounded-lg border border-border bg-muted/40 p-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="entry-hours" className="font-medium">
              About how many hours?
            </label>
            <div className="flex items-center gap-2">
              <Input
                id="entry-hours"
                type="number"
                inputMode="decimal"
                min={0}
                max={24}
                step={0.5}
                className="h-11 w-28 bg-card"
                aria-invalid={hoursInvalid}
                value={hoursText}
                onChange={(e) => setHoursText(e.target.value)}
              />
              <span className="text-sm text-muted-foreground">hours</span>
            </div>
            {hoursInvalid ? <p className="text-sm text-destructive">Enter a number between 0 and 24.</p> : null}
          </div>
          <div className="flex flex-col gap-3">
            <p id="entry-setting" className="font-medium">
              Where was the work?
            </p>
            <OptionGroup
              kind="single"
              options={SETTING_OPTIONS}
              labelledBy="entry-setting"
              value={draft.setting}
              onChange={(v) => update({ setting: v as WorkSetting | null })}
            />
          </div>
          <div className="flex flex-col gap-3">
            <p id="entry-ppe" className="font-medium">
              Breathing protection
            </p>
            <OptionGroup
              kind="single"
              options={PPE_OPTIONS.filter((o) => o.value !== "not_needed")}
              labelledBy="entry-ppe"
              value={draft.ppe === "not_needed" ? null : draft.ppe}
              onChange={(v) => update({ ppe: v as PpeUse | null })}
            />
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <div>
          <p id="entry-symptoms" className="font-medium">
            Symptoms you noticed
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Leave empty if you noticed none.</p>
        </div>
        <OptionGroup
          kind="multi"
          options={SYMPTOMS}
          labelledBy="entry-symptoms"
          value={draft.symptoms}
          onChange={(symptoms) => update({ symptoms })}
        />
      </div>

      {hasSymptoms ? (
        <div className="flex flex-col gap-3">
          <p id="entry-severity" className="font-medium">
            How would you rate them overall?
          </p>
          <OptionGroup
            kind="single"
            options={SEVERITY_OPTIONS}
            labelledBy="entry-severity"
            value={String(draft.severity === 0 ? 1 : draft.severity)}
            onChange={(v) => update({ severity: (v === null ? 1 : Number(v)) as SelfRating })}
          />
          <p className="text-sm text-muted-foreground">Your own rating. It is not a clinical measure.</p>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="entry-notes" className="font-medium">
          Notes <span className="text-sm font-normal text-muted-foreground">Optional</span>
        </label>
        <Textarea
          id="entry-notes"
          rows={3}
          maxLength={600}
          className="bg-card"
          placeholder="Tasks, places, anything unusual about the day"
          value={draft.notes}
          onChange={(e) => update({ notes: e.target.value })}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit">
          <Save />
          {existing ? "Update entry" : "Save entry"}
        </Button>
        {existing ? (
          <Button type="button" variant="ghost" onClick={() => onDateChange(toDayKey(today))}>
            <X />
            Stop editing
          </Button>
        ) : null}
      </div>
    </form>
  );
}
