import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CircleAlert, FileText, Pencil, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { QuestionField } from "@/components/assessment/QuestionField";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useWorkspace } from "@/hooks/use-app-state";
import { actions } from "@/services/app-store";
import { completion, missingQuestions, stepRows, visibleQuestions, visibleSteps } from "@/utils/assessment";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/assessment")({
  validateSearch: (search: Record<string, unknown>): { step?: string } => {
    const step = search["step"];
    return typeof step === "string" && step.length > 0 ? { step } : {};
  },
  head: () => ({
    meta: [
      { title: "Exposure assessment — AfterAir" },
      { name: "description", content: "A step-by-step questionnaire about agricultural work, exposures, protection, symptoms and constraints." },
      { property: "og:title", content: "Exposure assessment — AfterAir" },
      { property: "og:description", content: "A step-by-step questionnaire about agricultural work, exposures, protection, symptoms and constraints." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Assessment />
    </AppShell>
  ),
});

const SUMMARY = "summary";

function Assessment() {
  const { workspace, isDemo } = useWorkspace();
  const { answers } = workspace.assessment;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const steps = visibleSteps(answers);
  const stepIds = [...steps.map((s) => s.id as string), SUMMARY];
  // A step that no longer applies (or an unknown one in the link) falls back to the first step.
  const current = search.step !== undefined && stepIds.includes(search.step) ? search.step : (stepIds[0] ?? SUMMARY);
  const index = stepIds.indexOf(current);
  const step = steps.find((s) => s.id === current);
  const progress = completion(answers);

  const goTo = (id: string) => {
    void navigate({ to: ".", search: { step: id } });
    window.scrollTo({ top: 0 });
  };
  const previous = stepIds[index - 1];
  const next = stepIds[index + 1];

  return (
    <>
      <PageHeader
        eyebrow={isDemo ? "Exposure assessment · Synthetic demonstration data" : "Exposure assessment"}
        title="Tell us about your work"
        description="Answers are saved as you go. Skip anything you are unsure of; it will be listed as missing information rather than guessed."
      />

      <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside>
          <div className="panel p-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="eyebrow text-muted-foreground">Progress</p>
              <p className="font-mono text-sm">
                {progress.answered}/{progress.total}
              </p>
            </div>
            <Progress value={progress.percent} aria-label="Questions answered" className="mt-2 h-1.5" />
            <p className="mt-2 text-xs text-muted-foreground">
              Step {index + 1} of {stepIds.length}
            </p>
            <ol className="mt-4 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {stepIds.map((id, i) => {
                const def = steps.find((s) => s.id === id);
                const unanswered = def ? missingQuestions(answers, def.id).length : 0;
                const touched = def ? visibleQuestions(answers, def.id).some((q) => answers[q.id] !== undefined) : false;
                const done = def !== undefined && unanswered === 0;
                return (
                  <li key={id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => goTo(id)}
                      aria-current={id === current ? "step" : undefined}
                      className={cn(
                        "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors",
                        id === current ? "bg-teal-soft font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-5 items-center justify-center rounded-full border text-[0.65rem] font-mono",
                          done
                            ? "border-teal-ink bg-teal-ink text-primary-foreground"
                            : touched
                              ? "border-amber bg-amber-soft text-amber-ink"
                              : "border-input",
                        )}
                        aria-hidden="true"
                      >
                        {done ? <Check className="size-3" strokeWidth={3} /> : i + 1}
                      </span>
                      <span className="whitespace-nowrap lg:whitespace-normal">{def ? def.title : "Summary"}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>

        <div className="min-w-0">
          {step ? (
            <section className="panel p-5 sm:p-8" aria-labelledby="step-title">
              <p className="eyebrow text-teal-ink">
                Step {index + 1} of {stepIds.length}
              </p>
              <h2 id="step-title" className="mt-2 text-2xl">
                {step.title}
              </h2>
              <p className="mt-2 text-muted-foreground">{step.description}</p>
              <div className="mt-8 flex flex-col gap-9">
                {visibleQuestions(answers, step.id).map((question) => (
                  <QuestionField
                    key={question.id}
                    question={question}
                    value={answers[question.id]}
                    onChange={(value) => actions.answerQuestion(question, value)}
                  />
                ))}
              </div>
              {step.id === "symptoms" ? (
                <SafetyNote className="mt-8">
                  These are your own observations. AfterAir does not interpret them. If you feel very unwell or
                  have severe breathing difficulty, seek urgent medical help.
                </SafetyNote>
              ) : null}
            </section>
          ) : (
            <AssessmentSummary onEdit={goTo} />
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button variant="outline" disabled={previous === undefined} onClick={() => previous && goTo(previous)}>
              <ArrowLeft />
              Previous
            </Button>
            {next !== undefined ? (
              <Button onClick={() => goTo(next)}>
                {next === SUMMARY ? "Review summary" : "Next"}
                <ArrowRight />
              </Button>
            ) : (
              <Button
                onClick={() => {
                  actions.completeAssessment();
                  toast.success("Assessment saved", { description: "You can update your answers at any time." });
                }}
                disabled={Object.keys(answers).length === 0}
              >
                <Check />
                {workspace.assessment.completedAt ? "Save changes" : "Finish assessment"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function AssessmentSummary({ onEdit }: { onEdit: (step: string) => void }) {
  const { workspace } = useWorkspace();
  const { answers } = workspace.assessment;
  const steps = visibleSteps(answers);
  const missing = missingQuestions(answers);
  const empty = Object.keys(answers).length === 0;

  return (
    <section className="panel p-5 sm:p-8" aria-labelledby="summary-title">
      <p className="eyebrow text-teal-ink">Assessment summary</p>
      <h2 id="summary-title" className="mt-2 text-2xl">
        What you have reported
      </h2>
      <p className="mt-2 text-muted-foreground">
        A plain record of your answers. It is not scored, and it does not indicate whether you have or will develop
        any condition.
      </p>

      {missing.length > 0 ? (
        <p className="mt-6 flex items-start gap-2 rounded-md border border-amber/50 bg-amber-soft px-3 py-2.5 text-sm text-amber-ink">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {missing.length} {missing.length === 1 ? "question is" : "questions are"} unanswered and will appear as
            missing information in your handover report.
          </span>
        </p>
      ) : null}

      <div className="mt-6 flex flex-col divide-y divide-border">
        {steps.map((step) => (
          <div key={step.id} className="py-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h3 className="text-lg">{step.title}</h3>
              <Button variant="ghost" size="sm" onClick={() => onEdit(step.id)} aria-label={`Edit ${step.title}`}>
                <Pencil />
                Edit
              </Button>
            </div>
            <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {stepRows(answers, step.id)
                .filter((row) => row.value !== null || !row.optional)
                .map((row) => (
                  <div key={row.id} className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{row.label}</dt>
                    <dd className={cn("mt-0.5 text-sm", row.value === null && "italic text-amber-ink")}>
                      {row.value ?? "Not answered"}
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-5">
        <Button asChild variant="outline">
          <Link to="/report">
            <FileText />
            Open handover report
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/prevention">See prevention support</Link>
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="text-destructive hover:text-destructive" disabled={empty}>
              <RotateCcw />
              Clear all answers
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear every assessment answer?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes all answers in the assessment. Journal entries are kept. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep answers</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  actions.resetAssessment();
                  toast("Assessment answers cleared");
                  onEdit("occupation");
                }}
              >
                Clear answers
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </section>
  );
}
