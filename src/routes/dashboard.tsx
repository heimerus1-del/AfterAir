import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  FileText,
  NotebookPen,
  ShieldCheck,
  Wind,
} from "lucide-react";
import { useMemo } from "react";
import { FrequencyBars } from "@/components/charts/FrequencyBars";
import { WeeklyPatternChart } from "@/components/charts/WeeklyPatternChart";
import { AppShell } from "@/components/layout/AppShell";
import { describeActivity } from "@/components/shared/activity";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { SafetyNote } from "@/components/shared/SafetyNote";
import { StatTile } from "@/components/shared/StatTile";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SEVERITY_LABELS } from "@/data/options";
import { useEngineResult } from "@/hooks/use-engine-result";
import { useWorkspace } from "@/hooks/use-app-state";
import { completion } from "@/utils/assessment";
import { formatDateTime, formatDay } from "@/utils/dates";
import {
  entriesInRange,
  exposureFrequency,
  sortEntries,
  summarise,
  symptomFrequency,
  weeklySeries,
} from "@/utils/journal";
import { missingInformation } from "@/utils/missing";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AfterAir" },
      { name: "description", content: "Overview of reported exposures, symptoms, recent activity and missing information." },
      { property: "og:title", content: "Dashboard — AfterAir" },
      { property: "og:description", content: "Overview of reported exposures, symptoms, recent activity and missing information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Dashboard />
    </AppShell>
  ),
});

const WINDOW_DAYS = 30;

const QUICK_ACTIONS = [
  { to: "/journal" as const, label: "Record today", detail: "Add exposures and symptoms", icon: NotebookPen },
  { to: "/assessment" as const, label: "Exposure assessment", detail: "Answer or update questions", icon: ClipboardList },
  { to: "/prevention" as const, label: "Prevention support", detail: "Guidance for your situation", icon: ShieldCheck },
  { to: "/report" as const, label: "Handover report", detail: "Preview, print or export", icon: FileText },
];

function Dashboard() {
  const { workspace, isDemo } = useWorkspace();
  const today = useMemo(() => new Date(), []);
  const { answers } = workspace.assessment;

  const recent = useMemo(() => entriesInRange(workspace.journal, WINDOW_DAYS, today), [workspace.journal, today]);
  const summary = useMemo(() => summarise(recent), [recent]);
  const exposures = useMemo(() => exposureFrequency(recent), [recent]);
  const symptoms = useMemo(() => symptomFrequency(recent), [recent]);
  const weekly = useMemo(() => weeklySeries(workspace.journal, 6, today), [workspace.journal, today]);
  const missing = useMemo(() => missingInformation(workspace, today), [workspace, today]);
  const progress = completion(answers);
  const started = Object.keys(answers).length > 0;
  const latestSymptomEntry = sortEntries(recent).find((e) => e.symptoms.length > 0);
  const { result, failed } = useEngineResult({ answers, journal: recent, windowDays: WINDOW_DAYS });

  return (
    <>
      <PageHeader
        eyebrow={isDemo ? "Worker dashboard · Synthetic demonstration data" : "Worker dashboard"}
        title={isDemo ? "Demo worker overview" : "Your overview"}
        description={`What has been reported in the last ${WINDOW_DAYS} days, and what is still missing.`}
        actions={
          <Button asChild>
            <Link to="/journal">
              <NotebookPen />
              Record today
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Days recorded"
          value={`${summary.daysRecorded}/${WINDOW_DAYS}`}
          detail="Journal entries in the last 30 days"
          icon={CalendarCheck}
        />
        <StatTile
          label="Exposure days"
          value={String(summary.daysWithExposure)}
          detail={`${summary.totalHours} reported hours in total`}
          icon={Wind}
        />
        <StatTile
          label="Symptom days"
          value={String(summary.daysWithSymptoms)}
          detail="Days with any symptom reported"
          icon={Activity}
        />
        <div className="panel flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow text-muted-foreground">Assessment</p>
            <ClipboardList className="size-4 shrink-0 text-teal" aria-hidden="true" />
          </div>
          <p className="font-display text-4xl leading-none tracking-tight">{progress.percent}%</p>
          <Progress value={progress.percent} aria-label="Assessment completion" className="h-1.5" />
          <p className="text-sm text-muted-foreground">
            {started ? `${progress.answered} of ${progress.total} questions answered` : "Not started"}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Exposure history" description="Days on which each source was reported, last 30 days.">
          {exposures.length > 0 ? (
            <FrequencyBars data={exposures} tone="exposure" label="Reported exposure sources" />
          ) : (
            <EmptyState
              icon={Wind}
              title="No exposures recorded yet"
              description="Journal entries with an exposure will appear here."
              action={
                <Button asChild variant="outline" size="sm">
                  <Link to="/journal">Add a journal entry</Link>
                </Button>
              }
            />
          )}
        </Panel>

        <Panel title="Exposure frequency by week" description="Days per week with a reported exposure or symptom, last 6 weeks.">
          {workspace.journal.length > 0 ? (
            <>
              <WeeklyPatternChart data={weekly} />
              <p className="mt-3 text-xs text-muted-foreground">
                Shown side by side for reference. This does not show that exposures caused symptoms.
              </p>
            </>
          ) : (
            <EmptyState
              icon={CalendarCheck}
              title="Nothing to chart yet"
              description="Weekly patterns appear once the journal has entries."
            />
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Symptom journal summary" description="Symptoms as reported by the worker, last 30 days.">
          {symptoms.length > 0 ? (
            <>
              <ul className="divide-y divide-border">
                {symptoms.map((s) => (
                  <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-sm">
                    <span className="min-w-0 truncate">{s.label}</span>
                    <span className="font-mono text-muted-foreground">
                      {s.days} {s.days === 1 ? "day" : "days"}
                    </span>
                  </li>
                ))}
              </ul>
              {latestSymptomEntry ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  Most recent: {formatDay(latestSymptomEntry.date, "EEE d MMM")}, self-rated{" "}
                  {SEVERITY_LABELS[latestSymptomEntry.severity].toLowerCase()}.
                </p>
              ) : null}
            </>
          ) : (
            <EmptyState
              icon={Activity}
              title="No symptoms recorded"
              description="This means none were entered. It is not a finding that none occurred."
            />
          )}
        </Panel>

        <Panel title="Reported patterns" description={result ? `Source: ${result.engine}` : "Summary of the records"}>
          {failed ? (
            <p className="text-sm text-muted-foreground">The summary could not be produced. Your records are unaffected.</p>
          ) : result && result.observations.length > 0 ? (
            <ul className="flex flex-col gap-2.5 text-sm">
              {result.observations.map((o) => (
                <li key={o.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
                  <span className="mt-2 size-1.5 rounded-full bg-teal" aria-hidden="true" />
                  {o.statement}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No journal entries in this period to summarise.</p>
          )}
          <SafetyNote className="mt-5">
            {result?.limitations.join(" ") ?? "Counts of reported records only."}
          </SafetyNote>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Missing information" description="Gaps a healthcare professional may ask about.">
          {missing.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-teal-ink">
              <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
              No gaps found in the records.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {missing.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.target === "assessment" ? "/assessment" : "/journal"}
                    {...(item.target === "assessment" && item.step ? { search: { step: item.step } } : {})}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2.5 rounded-lg border border-amber/40 bg-amber-soft/60 px-3 py-2.5 text-sm transition-colors hover:border-amber"
                  >
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-amber-ink" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block font-medium">{item.label}</span>
                      <span className="block text-xs text-muted-foreground">{item.detail}</span>
                    </span>
                    <ArrowRight className="mt-0.5 size-4 shrink-0 text-amber-ink" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent activity">
          {workspace.activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet. Activity appears as you add records.</p>
          ) : (
            <ol className="flex flex-col gap-3.5">
              {workspace.activity.slice(0, 7).map((item) => (
                <li key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-sm">
                  <span className="mt-1.5 size-2 rounded-full border-2 border-teal" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block">{describeActivity(item)}</span>
                    <span className="block text-xs text-muted-foreground">{formatDateTime(item.at)}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel title="Quick actions">
          <ul className="flex flex-col gap-2">
            {QUICK_ACTIONS.map(({ to, label, detail, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-sm transition-colors hover:border-teal/60 hover:bg-teal-soft/50"
                >
                  <span className="flex size-8 items-center justify-center rounded-md bg-teal-soft text-teal-ink">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium">{label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{detail}</span>
                  </span>
                  <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
