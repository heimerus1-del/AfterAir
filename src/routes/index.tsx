import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenCheck,
  ClipboardList,
  FileText,
  FlaskConical,
  HardDrive,
  NotebookPen,
  ShieldCheck,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { actions } from "@/services/app-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AfterAir — the headlines fade, the exposure remains" },
      {
        name: "description",
        content:
          "A free occupational respiratory health record for agricultural workers: exposure assessment, daily journal, prevention support and a handover report for healthcare professionals.",
      },
      { property: "og:title", content: "AfterAir — the headlines fade, the exposure remains" },
      {
        property: "og:description",
        content:
          "Record dust, mould and bird exposures and reported symptoms, and take a clear handover report to a healthcare professional.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Landing,
});

const PROBLEM_POINTS = [
  {
    title: "Exposure is routine, not an event",
    body: "Opening bales, cleaning sheds and sweeping grain stores happen every working week. Nothing marks the day as one worth recording.",
  },
  {
    title: "The work history rarely reaches the clinic",
    body: "A short appointment may never get to what someone handles at work, in what condition, and for how many years.",
  },
  {
    title: "Advice assumes resources",
    body: "Guidance often starts with equipment an employer should supply. Many workers have to begin from what they can change themselves.",
  },
];

const FEATURES = [
  {
    icon: ClipboardList,
    title: "Adaptive exposure assessment",
    body: "A step-by-step questionnaire that only asks follow-ups that apply to your work.",
    to: "/assessment" as const,
  },
  {
    icon: NotebookPen,
    title: "Exposure and symptom journal",
    body: "A dated daily record with a timeline and charts of what you reported.",
    to: "/journal" as const,
  },
  {
    icon: ShieldCheck,
    title: "Prevention support",
    body: "Occupational safety education ordered around your money and workplace limits.",
    to: "/prevention" as const,
  },
  {
    icon: FileText,
    title: "Clinical handover report",
    body: "A printable summary of your history, with gaps and questions to raise.",
    to: "/report" as const,
  },
  {
    icon: BookOpenCheck,
    title: "Evidence centre",
    body: "Sources behind the project, each marked verified or pending verification.",
    to: "/evidence" as const,
  },
];

const LIMITS = [
  "It does not diagnose hypersensitivity pneumonitis, pulmonary fibrosis or any other condition.",
  "It does not calculate a risk score or the likelihood of disease.",
  "It does not recommend medicines or treatment.",
  "It does not claim to prevent disease or change health outcomes.",
  "It cannot tell how unwell someone is. Severe or sudden breathing difficulty needs urgent medical help.",
];

function Landing() {
  const navigate = useNavigate();

  const startAssessment = () => {
    actions.setMode("personal");
    void navigate({ to: "/assessment" });
  };
  const exploreDemo = () => {
    actions.setMode("demo");
    void navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Logo tone="light" />
          <nav aria-label="Main" className="flex items-center gap-1 text-sm text-sidebar-foreground/80">
            <Link to="/evidence" className="hidden rounded-md px-3 py-2 hover:text-sidebar-foreground sm:block">
              Evidence
            </Link>
            <Link to="/prevention" className="hidden rounded-md px-3 py-2 hover:text-sidebar-foreground sm:block">
              Prevention
            </Link>
            <Link
              to="/dashboard"
              className="rounded-md border border-navy-line px-3 py-2 text-sidebar-foreground hover:bg-sidebar-accent"
            >
              Open dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative isolate overflow-hidden bg-navy-deep text-sidebar-foreground">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-28 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14 lg:pb-24 lg:pt-36">
            <div>
              <p className="eyebrow text-teal">Occupational respiratory health · Agricultural work</p>
              <h1 className="mt-5 text-[2.6rem] leading-[1.05] sm:text-6xl">
                The headlines fade.
                <br />
                <span className="italic text-amber">The exposure remains.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-sidebar-foreground/80">
                AfterAir helps people who work with hay, grain, birds and livestock keep a clear record of what
                they breathe at work and how they feel, and carry that record to a healthcare professional.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button
                  size="lg"
                  onClick={startAssessment}
                  className="h-12 bg-teal px-6 text-base text-navy-deep hover:bg-teal/90"
                >
                  Start Assessment
                  <ArrowRight />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={exploreDemo}
                  className="h-12 border-navy-line bg-transparent px-6 text-base text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                >
                  <FlaskConical />
                  Explore Demo
                </Button>
              </div>
              {/* <p className="mt-5 flex items-center gap-2 text-sm text-sidebar-foreground/60">
                <HardDrive className="size-4 shrink-0" aria-hidden="true" />
                Free. No account. Your records stay in this browser.
              </p> */}
            </div>
            <figure className="mx-auto w-full max-w-md rounded-2xl border border-navy-line bg-[#102337] p-6 sm:p-8 lg:max-w-none">
              <p className="eyebrow text-teal">From exposure to evidence</p>
              <svg viewBox="0 0 320 220" className="mx-auto my-6 w-full" role="img" aria-label="Conceptual illustration of lungs surrounded by airborne particles">
                {[45, 70, 95].map((r) => <circle key={r} cx="160" cy="105" r={r} fill="none" stroke="#315064" strokeDasharray="4 6" />)}
                <path d="M150 28 V84 L120 112 M170 28 V84 L200 112" fill="none" stroke="#59bdbb" strokeWidth="5" strokeLinecap="round" />
                <path d="M140 60 C112 42 78 92 70 137 C62 180 112 184 137 158 Q150 140 148 105 Z M180 60 C208 42 242 92 250 137 C258 180 208 184 183 158 Q170 140 172 105 Z" fill="#153d49" stroke="#59bdbb" strokeWidth="2" />
                {[[48,65],[270,70],[45,155],[275,150],[98,110],[120,140],[205,100],[222,145],[160,190]].map(([x,y],i) => <circle key={i} cx={x} cy={y} r="3" fill="#e5b455" />)}
              </svg>
              <h2 className="text-3xl leading-tight text-amber">Invisible exposure. Visible evidence.</h2>
              <p className="mt-3 text-sm leading-relaxed text-sidebar-foreground/80">Turn everyday work exposures and reported symptoms into a record you can share with a healthcare professional.</p>
              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-navy-line pt-5 text-center text-sm">
                <div className="flex flex-col items-center gap-2"><ClipboardList className="size-6 text-teal" aria-hidden="true" />Assess</div>
                <div className="flex flex-col items-center gap-2"><NotebookPen className="size-6 text-teal" aria-hidden="true" />Track</div>
                <div className="flex flex-col items-center gap-2"><FileText className="size-6 text-teal" aria-hidden="true" />Report</div>
              </div>
              <figcaption className="mt-5 text-xs text-sidebar-foreground/60">Conceptual illustration, not a clinical finding.</figcaption>
            </figure>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <div>
              <p className="eyebrow text-teal-ink">The problem</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">Breathing at work, long after anyone is watching</h2>
              <p className="mt-5 leading-relaxed text-muted-foreground">
                Repeatedly breathing in dust from mouldy hay and grain, bird droppings and feathers is associated
                with hypersensitivity pneumonitis, an inflammatory lung condition. In some people it is associated
                with lasting scarring of the lungs, known as pulmonary fibrosis.
              </p>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Public attention to these hazards comes and goes. The work does not. AfterAir is built for the
                long stretch in between, when the record of what happened depends on the worker.
              </p>
            </div>
            <ol className="flex flex-col divide-y divide-border border-y border-border">
              {PROBLEM_POINTS.map((point, i) => (
                <li key={point.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-5 py-6">
                  <span className="font-mono text-sm text-teal-ink">0{i + 1}</span>
                  <div>
                    <h3 className="text-xl">{point.title}</h3>
                    <p className="mt-2 text-muted-foreground">{point.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-y border-border bg-paper">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
            <p className="eyebrow text-teal-ink">What AfterAir does</p>
            <h2 className="mt-3 max-w-2xl text-3xl sm:text-4xl">
              One record, from the first question to the clinic door
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, body, to }) => (
                <Link
                  key={to}
                  to={to}
                  className="panel group flex flex-col gap-3 p-6 transition-colors hover:border-teal/60"
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-teal-soft text-teal-ink">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-xl">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-teal-ink">
                    Open
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
              <div className="flex flex-col justify-center gap-3 rounded-xl border border-dashed border-input p-6">
                <p className="eyebrow text-muted-foreground">Built to connect</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  The records are structured so an independently developed exposure intelligence engine can read
                  them. Until it is connected, AfterAir shows plain counts of what was reported.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="grid gap-10 rounded-2xl border border-amber/50 bg-amber-soft p-6 sm:p-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
            <div>
              <p className="eyebrow text-amber-ink">Medical limitations</p>
              <h2 className="mt-3 text-3xl">What AfterAir is not</h2>
              <p className="mt-4 leading-relaxed text-amber-ink">
                AfterAir is a record-keeping and education tool. Everything in it is what a worker reported.
                Nothing in it is a clinical finding. Only a qualified healthcare professional can examine, test
                and diagnose.
              </p>
            </div>
            <ul className="flex flex-col gap-3">
              {LIMITS.map((limit) => (
                <li key={limit} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-foreground">
                  <span className="mt-0.5 flex size-5 items-center justify-center rounded-full bg-amber/40 text-amber-ink">
                    <X className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {limit}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl">Start with ten minutes of questions</h2>
              <p className="mt-2 text-muted-foreground">Or look around first using synthetic demonstration records.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={startAssessment} className="h-12 px-6 text-base">
                Start Assessment
                <ArrowRight />
              </Button>
              <Button size="lg" variant="outline" onClick={exploreDemo} className="h-12 px-6 text-base">
                Explore Demo
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo />
          <p>An educational hackathon project. Not a medical device and not a substitute for professional care.</p>
        </div>
      </footer>
    </div>
  );
}
