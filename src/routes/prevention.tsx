import { createFileRoute, Link } from "@tanstack/react-router";
import { RotateCcw, Search, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { SafetyNote } from "@/components/shared/SafetyNote";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONSTRAINT_TAGS, GUIDANCE, GUIDANCE_CATEGORIES } from "@/data/guidance";
import { EXPOSURE_SOURCES, labelFor } from "@/data/options";
import { useWorkspace } from "@/hooks/use-app-state";
import type { ConstraintTag, GuidanceCategoryId } from "@/types";
import { rankGuidance, reportedSources, tagsFromAnswers, type RankedGuidance } from "@/utils/guidance";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/prevention")({
  head: () => ({
    meta: [
      { title: "Prevention support — AfterAir" },
      { name: "description", content: "Occupational safety education for agricultural dust, mould and bird exposure, ordered around workplace and financial constraints." },
      { property: "og:title", content: "Prevention support — AfterAir" },
      { property: "og:description", content: "Occupational safety education for agricultural dust, mould and bird exposure, ordered around workplace and financial constraints." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Prevention />
    </AppShell>
  ),
});

const TAG_LABEL = new Map(CONSTRAINT_TAGS.map((t) => [t.id, t.label]));

function Prevention() {
  const { workspace, isDemo } = useWorkspace();
  const { answers } = workspace.assessment;
  const fromAssessment = useMemo(() => tagsFromAnswers(answers), [answers]);
  const [override, setOverride] = useState<ConstraintTag[] | null>(null);
  const [category, setCategory] = useState<GuidanceCategoryId | "all">("all");
  const [query, setQuery] = useState("");

  const active = override ?? fromAssessment;
  const sources = useMemo(
    () => reportedSources(answers, workspace.journal.flatMap((e) => e.exposures)),
    [answers, workspace.journal],
  );

  const ranked = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = GUIDANCE.filter(
      (g) =>
        (category === "all" || g.category === category) &&
        (q === "" || `${g.title} ${g.body} ${g.steps.join(" ")}`.toLowerCase().includes(q)),
    );
    return rankGuidance(items, active);
  }, [active, category, query]);

  const toggle = (tag: ConstraintTag) =>
    setOverride(active.includes(tag) ? active.filter((t) => t !== tag) : [...active, tag]);

  const groups = GUIDANCE_CATEGORIES.map((c) => ({ ...c, items: ranked.filter((r) => r.item.category === c.id) })).filter(
    (g) => g.items.length > 0,
  );

  return (
    <>
      <PageHeader
        eyebrow={isDemo ? "Prevention support · Synthetic demonstration data" : "Prevention support"}
        title="Safer ways of working, within your limits"
        description="General occupational safety education about dust, mould and bird exposure. Ordered around what you can realistically change."
      />

      <SafetyNote className="mb-6">
        This is education about working conditions. It is not medical advice, it does not diagnose, and it does not
        recommend treatment. Following it is not a guarantee against illness.
      </SafetyNote>

      <Panel
        title="Your constraints"
        description={
          override === null
            ? fromAssessment.length > 0
              ? "Taken from your exposure assessment. Adjust them here without changing your answers."
              : "None recorded in your assessment. Select any that apply to reorder the guidance."
            : "Adjusted on this page."
        }
        action={
          override !== null ? (
            <Button variant="ghost" size="sm" onClick={() => setOverride(null)}>
              <RotateCcw />
              Use my assessment
            </Button>
          ) : undefined
        }
      >
        <div role="group" aria-label="Constraints" className="flex flex-wrap gap-2">
          {CONSTRAINT_TAGS.map((tag) => {
            const on = active.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggle(tag.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  on ? "border-navy bg-navy text-primary-foreground" : "border-input bg-card hover:border-teal",
                )}
              >
                {tag.label}
              </button>
            );
          })}
        </div>
        {fromAssessment.length === 0 && override === null ? (
          <p className="mt-4 text-sm text-muted-foreground">
            The{" "}
            <Link to="/assessment" search={{ step: "constraints" }} className="font-medium text-teal-ink underline underline-offset-4">
              constraints step of the assessment
            </Link>{" "}
            saves these for next time.
          </p>
        ) : null}
      </Panel>

      <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            aria-label="Search guidance"
            placeholder="Search guidance"
            className="h-11 bg-card pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {ranked.length} of {GUIDANCE.length} items
        </p>
      </div>

      <div role="radiogroup" aria-label="Category" className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {[{ id: "all" as const, title: "All topics" }, ...GUIDANCE_CATEGORIES].map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={category === c.id}
            onClick={() => setCategory(c.id)}
            className={cn(
              "shrink-0 rounded-md border px-3 py-1.5 text-sm transition-colors",
              category === c.id ? "border-teal bg-teal-soft font-medium text-accent-foreground" : "border-transparent text-muted-foreground hover:bg-muted",
            )}
          >
            {c.title}
          </button>
        ))}
      </div>

      {groups.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={ShieldCheck} title="No guidance matches" description="Try a different search word or topic." />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-12">
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`cat-${group.id}`}>
              <div className="border-b border-border pb-3">
                <h2 id={`cat-${group.id}`} className="text-2xl">
                  {group.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{group.blurb}</p>
              </div>
              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                {group.items.map((r) => (
                  <GuidanceCard key={r.item.id} ranked={r} sources={sources} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

const FIT_STYLE: Record<RankedGuidance["fit"], { label: string; className: string } | null> = {
  fits: { label: "Works within your constraints", className: "bg-teal-soft text-teal-ink border-teal/40" },
  partly: { label: "Partly within your constraints", className: "bg-muted text-muted-foreground border-input" },
  may_not_fit: { label: "May be hard with your constraints", className: "bg-amber-soft text-amber-ink border-amber/50" },
  general: null,
};

function GuidanceCard({ ranked, sources }: { ranked: RankedGuidance; sources: string[] }) {
  const { item, fit, unmet } = ranked;
  const style = FIT_STYLE[fit];
  const related = item.relatesTo.filter((id) => sources.includes(id));

  return (
    <article className="panel flex flex-col p-5">
      {style ? (
        <span className={cn("mb-3 inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs font-medium", style.className)}>
          {style.label}
        </span>
      ) : null}
      <h3 className="text-lg">{item.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
      <ul className="mt-4 flex flex-col gap-2 text-sm">
        {item.steps.map((step) => (
          <li key={step} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
            <span className="mt-2 size-1.5 rounded-full bg-teal" aria-hidden="true" />
            {step}
          </li>
        ))}
      </ul>
      {fit !== "fits" && unmet.length > 0 ? (
        <p className="mt-4 text-xs text-amber-ink">
          May depend on: {unmet.map((t) => (TAG_LABEL.get(t) ?? t).toLowerCase()).join("; ")}.
        </p>
      ) : null}
      {related.length > 0 ? (
        <p className="mt-3 text-xs text-teal-ink">
          Relates to what you reported: {related.map((id) => labelFor(EXPOSURE_SOURCES, id).toLowerCase()).join(", ")}.
        </p>
      ) : null}
      <dl className="mt-auto grid gap-2 border-t border-border pt-4 text-xs [&>div]:grid [&>div]:grid-cols-[5.5rem_minmax(0,1fr)] [&>div]:gap-2">
        <div className="mt-5">
          <dt className="eyebrow text-muted-foreground">Source type</dt>
          <dd>{item.source.sourceType}</dd>
        </div>
        <div>
          <dt className="eyebrow text-muted-foreground">Reference</dt>
          <dd className={cn(item.source.reference === "" && "italic text-muted-foreground")}>
            {item.source.reference || "Not yet attached"}
          </dd>
        </div>
        <div className="items-center">
          <dt className="eyebrow text-muted-foreground">Status</dt>
          <dd>
            <StatusBadge status={item.source.status} />
          </dd>
        </div>
      </dl>
    </article>
  );
}
