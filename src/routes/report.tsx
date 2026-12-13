import { createFileRoute } from "@tanstack/react-router";
import { Download, FileJson, Printer } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { ReportDocument } from "@/components/report/ReportDocument";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspace } from "@/hooks/use-app-state";
import { actions } from "@/services/app-store";
import { toDayKey } from "@/utils/dates";
import { downloadText } from "@/utils/download";
import { buildReport, reportToText } from "@/utils/report";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Clinical handover report — AfterAir" },
      { name: "description", content: "Preview, print and export a worker-reported occupational exposure and symptom history for a healthcare professional." },
      { property: "og:title", content: "Clinical handover report — AfterAir" },
      { property: "og:description", content: "Preview, print and export a worker-reported occupational exposure and symptom history for a healthcare professional." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Report />
    </AppShell>
  ),
});

const PERIODS = [30, 90, 180];

function Report() {
  const { workspace, isDemo } = useWorkspace();
  const today = useMemo(() => new Date(), []);
  const [period, setPeriod] = useState(90);
  const report = useMemo(() => buildReport(workspace, isDemo, today, period), [workspace, isDemo, today, period]);
  const stamp = toDayKey(today);

  const print = () => {
    actions.logReportExport("printed");
    window.print();
  };
  const exportText = () => {
    downloadText(`afterair-handover-report-${stamp}.txt`, reportToText(report));
    actions.logReportExport("exported as text");
    toast.success("Report downloaded as a text file");
  };
  const exportData = () => {
    downloadText(
      `afterair-records-${stamp}.json`,
      JSON.stringify({ format: "afterair-records", version: 1, synthetic: isDemo, exportedOn: stamp, ...workspace }, null, 2),
      "application/json",
    );
    actions.logReportExport("exported as a data file");
    toast.success("Records downloaded as a data file");
  };

  return (
    <>
      <PageHeader
        eyebrow={isDemo ? "Handover report · Synthetic demonstration data" : "Handover report"}
        title="Clinical handover report"
        description="A summary of what you have reported, laid out for a healthcare professional. Check it, then print or export it."
        actions={
          <>
            <Button onClick={print}>
              <Printer />
              Print or save as PDF
            </Button>
            <Button variant="outline" onClick={exportText}>
              <Download />
              Export text
            </Button>
            <Button variant="outline" onClick={exportData}>
              <FileJson />
              Export data
            </Button>
          </>
        }
      />

      <div className="grid gap-8 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="no-print">
          <div className="panel flex flex-col gap-5 p-5 xl:sticky xl:top-8">
            <h2 className="text-lg">Report options</h2>
            <div className="flex flex-col gap-2">
              <label htmlFor="report-period" className="text-sm font-medium">
                Journal period
              </label>
              <Select value={String(period)} onValueChange={(v) => setPeriod(Number(v))}>
                <SelectTrigger id="report-period" className="h-11 bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIODS.map((p) => (
                    <SelectItem key={p} value={String(p)}>
                      Last {p} days
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="report-name" className="text-sm font-medium">
                Name on the report <span className="font-normal text-muted-foreground">Optional</span>
              </label>
              <Input
                id="report-name"
                className="h-11 bg-card"
                maxLength={80}
                value={workspace.profile.name}
                onChange={(e) => actions.updateProfile({ name: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="report-note" className="text-sm font-medium">
                Your own note <span className="font-normal text-muted-foreground">Optional</span>
              </label>
              <Textarea
                id="report-note"
                rows={4}
                maxLength={800}
                className="bg-card"
                placeholder="Anything you want the professional to know"
                value={workspace.profile.reportNote}
                onChange={(e) => actions.updateProfile({ reportNote: e.target.value })}
              />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              The report is built in this browser and is not sent anywhere. To save a PDF, choose “Save as PDF” in
              the print window.
            </p>
          </div>
        </aside>

        <ReportDocument report={report} />
      </div>
    </>
  );
}
