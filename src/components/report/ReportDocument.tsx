import { LogoMark } from "@/components/layout/Logo";
import type { AnsweredRow } from "@/utils/assessment";
import { formatDay } from "@/utils/dates";
import { describeEntry, REPORT_DISCLAIMER, type ReportModel } from "@/utils/report";
import { cn } from "@/lib/utils";

function Section({ number, title, note, children }: { number: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="print-avoid-break border-t border-border py-6">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-xs text-teal-ink">{number}</span>
        <h3 className="text-xl">{title}</h3>
      </div>
      {note ? <p className="mt-1 pl-8 text-xs text-muted-foreground">{note}</p> : null}
      <div className="mt-4 pl-0 sm:pl-8">{children}</div>
    </section>
  );
}

function Rows({ rows }: { rows: AnsweredRow[] }) {
  const shown = rows.filter((row) => row.value !== null || !row.optional);
  if (shown.length === 0) return <p className="text-sm italic text-muted-foreground">Not recorded.</p>;
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
      {shown.map((row) => (
        <div key={row.id} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{row.label}</dt>
          <dd className={cn("mt-0.5 text-sm", row.value === null && "italic text-amber-ink")}>{row.value ?? "Not recorded"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The printable handover report. Pure presentation of a ReportModel. */
export function ReportDocument({ report }: { report: ReportModel }) {
  const s = report.journalSummary;
  return (
    <article className="panel print-plain mx-auto max-w-3xl p-6 sm:p-10" aria-label="Clinical handover report">
      <header className="pb-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-7" />
            <span className="font-display text-lg">AfterAir</span>
          </div>
          <p className="eyebrow text-muted-foreground">Worker-reported</p>
        </div>
        <h2 className="mt-6 text-3xl">Clinical handover report</h2>
        <p className="mt-1 text-muted-foreground">Occupational exposure and symptom history, as reported by the worker</p>
        {report.isDemo ? (
          <p className="mt-4 rounded-md border border-amber/60 bg-amber-soft px-3 py-2 text-sm font-medium text-amber-ink">
            Synthetic demonstration data. This report describes no real person.
          </p>
        ) : null}
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="eyebrow text-muted-foreground">Name</dt>
            <dd className={cn("mt-1", !report.name && "italic text-muted-foreground")}>{report.name || "Not provided"}</dd>
          </div>
          <div>
            <dt className="eyebrow text-muted-foreground">Prepared</dt>
            <dd className="mt-1">{formatDay(report.generatedOn.slice(0, 10))}</dd>
          </div>
          <div>
            <dt className="eyebrow text-muted-foreground">Journal period</dt>
            <dd className="mt-1">
              {formatDay(report.periodStart, "d MMM")} – {formatDay(report.periodEnd)}
            </dd>
          </div>
        </dl>
        <p className="mt-6 rounded-md bg-teal-soft px-4 py-3 text-sm text-accent-foreground">{REPORT_DISCLAIMER}</p>
      </header>

      <Section number="01" title="Occupational history">
        <Rows rows={report.occupation} />
      </Section>

      <Section number="02" title="Exposure summary" note="Reported in the exposure assessment.">
        <Rows rows={report.exposure} />
        <h4 className="mt-6 text-sm font-semibold">Protective equipment</h4>
        <div className="mt-3">
          <Rows rows={report.protection} />
        </div>
      </Section>

      <Section number="03" title="Symptom history" note="Reported by the worker. Not examined or measured.">
        <Rows rows={report.symptoms} />
      </Section>

      <Section
        number="04"
        title="Journal record"
        note={`Daily entries over ${report.periodDays} days. Days without an entry are unknown.`}
      >
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["Days recorded", `${s.daysRecorded} of ${report.periodDays}`],
            ["Exposure days", String(s.daysWithExposure)],
            ["Symptom days", String(s.daysWithSymptoms)],
            ["Reported hours", String(s.totalHours)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md border border-border px-3 py-2.5">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 font-display text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          Exposure and symptoms were both reported on {s.daysWithBoth} days. This is a count of entries and does not
          indicate cause.
        </p>

        {report.exposureFrequency.length > 0 || report.symptomFrequency.length > 0 ? (
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            {[
              { title: "Exposure sources (days reported)", items: report.exposureFrequency },
              { title: "Symptoms (days reported)", items: report.symptomFrequency },
            ].map((block) => (
              <div key={block.title}>
                <h4 className="text-sm font-semibold">{block.title}</h4>
                {block.items.length === 0 ? (
                  <p className="mt-2 text-sm italic text-muted-foreground">None recorded.</p>
                ) : (
                  <ul className="mt-2 divide-y divide-border text-sm">
                    {block.items.map((f) => (
                      <li key={f.id} className="flex justify-between gap-3 py-1.5">
                        <span>{f.label}</span>
                        <span className="font-mono text-muted-foreground">{f.days}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : null}

        {report.entries.length > 0 ? (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <caption className="pb-2 text-left text-sm font-semibold">Entries in this period</caption>
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th scope="col" className="py-2 pr-3 font-medium">Date</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Exposures</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Protection</th>
                  <th scope="col" className="py-2 font-medium">Symptoms</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border align-top">
                {report.entries.map((entry) => {
                  const d = describeEntry(entry);
                  return (
                    <tr key={entry.id}>
                      <td className="whitespace-nowrap py-2 pr-3">{formatDay(entry.date, "d MMM")}</td>
                      <td className="py-2 pr-3">
                        {d.exposures}
                        {entry.notes ? <span className="block text-xs text-muted-foreground">{entry.notes}</span> : null}
                      </td>
                      <td className="py-2 pr-3">{entry.exposures.length > 0 ? d.protection : "—"}</td>
                      <td className="py-2">{d.symptoms}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-5 text-sm italic text-muted-foreground">No journal entries in this period.</p>
        )}
      </Section>

      <Section number="05" title="Workplace and financial constraints">
        <Rows rows={report.constraints} />
      </Section>

      <Section number="06" title="Missing information" note="Gaps in the worker's records, listed so they are not mistaken for negative answers.">
        {report.missing.length === 0 ? (
          <p className="text-sm">No gaps identified in the records.</p>
        ) : (
          <ul className="flex flex-col gap-2 text-sm">
            {report.missing.map((item) => (
              <li key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
                <span className="mt-2 size-1.5 rounded-full bg-amber" aria-hidden="true" />
                <span>
                  <span className="font-medium">{item.label}</span>
                  {item.detail ? <span className="text-muted-foreground"> — {item.detail}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section number="07" title="Questions to discuss with a healthcare professional">
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm marker:font-mono marker:text-teal-ink">
          {report.questions.map((q) => (
            <li key={q} className="pl-1">
              {q}
            </li>
          ))}
        </ol>
      </Section>

      {report.note ? (
        <Section number="08" title="Worker's own note">
          <p className="whitespace-pre-wrap text-sm">{report.note}</p>
        </Section>
      ) : null}

      <footer className="border-t border-border pt-5 text-xs text-muted-foreground">
        Prepared with AfterAir, an educational record-keeping tool. Not a medical device. Contains no clinical
        findings, risk scores or diagnosis.
      </footer>
    </article>
  );
}
