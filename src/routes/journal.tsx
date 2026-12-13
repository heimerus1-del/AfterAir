import { createFileRoute } from "@tanstack/react-router";
import { NotebookPen, Pencil, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { DailyPatternChart } from "@/components/charts/DailyPatternChart";
import { FrequencyBars } from "@/components/charts/FrequencyBars";
import { EntryForm } from "@/components/journal/EntryForm";
import { Timeline } from "@/components/journal/Timeline";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { SafetyNote } from "@/components/shared/SafetyNote";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/hooks/use-app-state";
import { actions } from "@/services/app-store";
import type { JournalEntry } from "@/types";
import { formatDay, toDayKey } from "@/utils/dates";
import { dailySeries, entriesInRange, exposureFrequency, sortEntries, summarise, symptomFrequency } from "@/utils/journal";
import { describeEntry } from "@/utils/report";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Exposure and symptom journal — AfterAir" },
      { name: "description", content: "Record daily exposures and symptoms, review past entries and see reported patterns over time." },
      { property: "og:title", content: "Exposure and symptom journal — AfterAir" },
      { property: "og:description", content: "Record daily exposures and symptoms, review past entries and see reported patterns over time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Journal />
    </AppShell>
  ),
});

const RANGES = [14, 30, 90] as const;

function Journal() {
  const { workspace, isDemo } = useWorkspace();
  const today = useMemo(() => new Date(), []);
  const [date, setDate] = useState(() => toDayKey(today));
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const [pendingDelete, setPendingDelete] = useState<JournalEntry | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const entries = workspace.journal;
  const sorted = useMemo(() => sortEntries(entries), [entries]);
  const inRange = useMemo(() => entriesInRange(entries, range, today), [entries, range, today]);
  const series = useMemo(() => dailySeries(entries, range, today), [entries, range, today]);
  const summary = useMemo(() => summarise(inRange), [inRange]);
  const exposures = useMemo(() => exposureFrequency(inRange), [inRange]);
  const symptoms = useMemo(() => symptomFrequency(inRange), [inRange]);

  const openDay = (day: string) => {
    setDate(day);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <PageHeader
        eyebrow={isDemo ? "Journal · Synthetic demonstration data" : "Journal"}
        title="Exposure and symptom journal"
        description="One entry per day. Record what you worked with and how you felt, including the days when nothing happened."
      />

      <Panel
        title="Timeline"
        description="Select a day to open or add its entry."
        action={
          <div role="radiogroup" aria-label="Time range" className="flex rounded-md border border-input p-0.5">
            {RANGES.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={range === r}
                onClick={() => setRange(r)}
                className={cn(
                  "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                  range === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r} days
              </button>
            ))}
          </div>
        }
      >
        <Timeline days={series} selected={date} onSelect={openDay} />
      </Panel>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div ref={formRef} className="scroll-mt-20">
          <Panel title="Daily entry" description="Reported by you. Saved in this browser.">
            <EntryForm date={date} entries={entries} today={today} onDateChange={setDate} />
          </Panel>
        </div>

        <Panel title="Historical entries" description={`${sorted.length} ${sorted.length === 1 ? "entry" : "entries"} in total, newest first.`}>
          {sorted.length === 0 ? (
            <EmptyState
              icon={NotebookPen}
              title="No entries yet"
              description="Your first saved entry will appear here, where you can edit or delete it."
            />
          ) : (
            <ul className="-mr-2 flex max-h-[46rem] flex-col gap-3 overflow-y-auto pr-2">
              {sorted.map((entry) => {
                const d = describeEntry(entry);
                return (
                  <li
                    key={entry.id}
                    className={cn(
                      "rounded-lg border p-4 transition-colors",
                      entry.date === date ? "border-teal bg-teal-soft/50" : "border-border",
                    )}
                  >
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                      <p className="truncate font-medium">{formatDay(entry.date, "EEE d MMM yyyy")}</p>
                      <div className="flex shrink-0 gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          aria-label={`Edit entry for ${formatDay(entry.date)}`}
                          onClick={() => openDay(entry.date)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-destructive hover:text-destructive"
                          aria-label={`Delete entry for ${formatDay(entry.date)}`}
                          onClick={() => setPendingDelete(entry)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <dl className="mt-2 grid gap-1.5 text-sm">
                      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
                        <dt className="text-muted-foreground">Exposures</dt>
                        <dd>{d.exposures}</dd>
                      </div>
                      {entry.exposures.length > 0 ? (
                        <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
                          <dt className="text-muted-foreground">Protection</dt>
                          <dd className={cn(entry.ppe === null && "italic text-amber-ink")}>{d.protection}</dd>
                        </div>
                      ) : null}
                      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
                        <dt className="text-muted-foreground">Symptoms</dt>
                        <dd>{d.symptoms}</dd>
                      </div>
                      {entry.notes ? (
                        <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2">
                          <dt className="text-muted-foreground">Notes</dt>
                          <dd>{entry.notes}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-6 flex flex-col gap-6">
        <Panel
          title="Reported exposure and symptoms by day"
          description={`Last ${range} days. ${summary.daysRecorded} days have an entry; the rest are unknown.`}
        >
          {inRange.length > 0 ? (
            <DailyPatternChart data={series} />
          ) : (
            <EmptyState icon={NotebookPen} title="No entries in this period" description="Choose a longer range or add an entry." />
          )}
          <SafetyNote className="mt-5">
            These charts show what was recorded, side by side. They cannot show whether an exposure caused a
            symptom. Exposure and symptoms were both reported on {summary.daysWithBoth} of {summary.daysRecorded}{" "}
            recorded days; a healthcare professional is the right person to interpret that.
          </SafetyNote>
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Exposure sources reported" description={`Days reported, last ${range} days.`}>
            {exposures.length > 0 ? (
              <FrequencyBars data={exposures} tone="exposure" label="Reported exposure sources" />
            ) : (
              <p className="text-sm text-muted-foreground">No exposures recorded in this period.</p>
            )}
          </Panel>
          <Panel title="Symptoms reported" description={`Days reported, last ${range} days.`}>
            {symptoms.length > 0 ? (
              <FrequencyBars data={symptoms} tone="symptom" label="Reported symptoms" />
            ) : (
              <p className="text-sm text-muted-foreground">No symptoms recorded in this period.</p>
            )}
          </Panel>
        </div>
      </div>

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete ? `The entry for ${formatDay(pendingDelete.date, "EEEE d MMMM yyyy")} will be removed. This cannot be undone.` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep entry</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!pendingDelete) return;
                actions.deleteEntry(pendingDelete.id);
                toast("Entry deleted", { description: formatDay(pendingDelete.date, "EEEE d MMMM yyyy") });
                setPendingDelete(null);
              }}
            >
              Delete entry
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
