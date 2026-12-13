import { createFileRoute } from "@tanstack/react-router";
import { BookOpenCheck, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EvidenceForm } from "@/components/evidence/EvidenceForm";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { SafetyNote } from "@/components/shared/SafetyNote";
import { STATUS_LABELS, StatusBadge } from "@/components/shared/StatusBadge";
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EVIDENCE_CATEGORIES } from "@/data/evidence";
import { useAppState } from "@/hooks/use-app-state";
import { actions } from "@/services/app-store";
import type { EvidenceCategory, EvidenceEntry, VerificationStatus } from "@/types";
import { formatDay } from "@/utils/dates";
import { newId } from "@/utils/download";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/evidence")({
  head: () => ({
    meta: [
      { title: "Evidence centre — AfterAir" },
      { name: "description", content: "Headlines, scientific literature, clinical guidelines and existing solutions behind AfterAir, each with its verification status." },
      { property: "og:title", content: "Evidence centre — AfterAir" },
      { property: "og:description", content: "Headlines, scientific literature, clinical guidelines and existing solutions behind AfterAir, each with its verification status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <AppShell>
      <Evidence />
    </AppShell>
  ),
});

const STATUS_ORDER: VerificationStatus[] = ["verified", "pending", "unverifiable"];

function blankEntry(category: EvidenceCategory): EvidenceEntry {
  return {
    id: newId(),
    category,
    title: "",
    source: "",
    year: "",
    url: "",
    summary: "",
    limitations: "",
    status: "pending",
    verifiedBy: "",
    verifiedOn: "",
    origin: "team",
  };
}

function Evidence() {
  const { evidence } = useAppState();
  const [tab, setTab] = useState<EvidenceCategory>("headline");
  const [filter, setFilter] = useState<VerificationStatus | "all">("all");
  const [editing, setEditing] = useState<EvidenceEntry | null>(null);
  const [pendingDelete, setPendingDelete] = useState<EvidenceEntry | null>(null);

  const counts = STATUS_ORDER.map((status) => ({ status, count: evidence.filter((e) => e.status === status).length }));
  const isNew = editing !== null && !evidence.some((e) => e.id === editing.id);

  return (
    <>
      <PageHeader
        eyebrow="Evidence centre"
        title="What the project rests on"
        description="Every source is listed with its verification status. Nothing is presented as checked until someone has read the original."
        actions={
          <Button onClick={() => setEditing(blankEntry(tab))}>
            <Plus />
            Add entry
          </Button>
        }
      />

      <SafetyNote className="mb-6">
        No entry here has been verified yet. Titles marked pending are listed for the team to check against the
        original publication; no findings, figures or links are quoted from them. Open slots describe what still
        needs to be sourced.
      </SafetyNote>

      <div role="radiogroup" aria-label="Filter by verification status" className="grid gap-3 sm:grid-cols-4">
        <button
          type="button"
          role="radio"
          aria-checked={filter === "all"}
          onClick={() => setFilter("all")}
          className={cn("panel p-4 text-left transition-colors", filter === "all" && "border-navy ring-1 ring-navy")}
        >
          <span className="eyebrow block text-muted-foreground">All entries</span>
          <span className="mt-1 block font-display text-3xl">{evidence.length}</span>
        </button>
        {counts.map(({ status, count }) => (
          <button
            key={status}
            type="button"
            role="radio"
            aria-checked={filter === status}
            onClick={() => setFilter(status)}
            className={cn("panel p-4 text-left transition-colors", filter === status && "border-navy ring-1 ring-navy")}
          >
            <span className="eyebrow block text-muted-foreground">{STATUS_LABELS[status]}</span>
            <span className="mt-1 block font-display text-3xl">{count}</span>
          </button>
        ))}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as EvidenceCategory)} className="mt-8">
        <div className="overflow-x-auto pb-1">
          <TabsList className="h-auto">
            {EVIDENCE_CATEGORIES.map((c) => (
              <TabsTrigger key={c.id} value={c.id} className="px-3 py-2">
                {c.title}
                <span className="ml-2 font-mono text-xs text-muted-foreground">
                  {evidence.filter((e) => e.category === c.id).length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {EVIDENCE_CATEGORIES.map((c) => {
          const items = evidence.filter((e) => e.category === c.id && (filter === "all" || e.status === filter));
          return (
            <TabsContent key={c.id} value={c.id} className="mt-5">
              <p className="max-w-3xl text-muted-foreground">{c.description}</p>
              {items.length === 0 ? (
                <div className="mt-5">
                  <EmptyState
                    icon={BookOpenCheck}
                    title={filter === "all" ? `No ${c.singular} entries yet` : `No ${STATUS_LABELS[filter].toLowerCase()} entries here`}
                    description="Add an entry once you have the original source to hand."
                    action={
                      <Button variant="outline" size="sm" onClick={() => setEditing(blankEntry(c.id))}>
                        <Plus />
                        Add {c.singular}
                      </Button>
                    }
                  />
                </div>
              ) : (
                <ul className="mt-5 grid gap-4 lg:grid-cols-2">
                  {items.map((entry) => (
                    <li key={entry.id} className="panel flex flex-col gap-3 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge status={entry.status} />
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="size-8" aria-label={`Edit ${entry.title}`} onClick={() => setEditing(entry)}>
                            <Pencil />
                          </Button>
                          {entry.origin === "team" ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-destructive hover:text-destructive"
                              aria-label={`Delete ${entry.title}`}
                              onClick={() => setPendingDelete(entry)}
                            >
                              <Trash2 />
                            </Button>
                          ) : null}
                        </div>
                      </div>
                      <h3 className="text-lg leading-snug">{entry.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {entry.source}
                        {entry.year ? ` · ${entry.year}` : ""}
                      </p>
                      {entry.summary ? <p className="text-sm leading-relaxed">{entry.summary}</p> : null}
                      {entry.limitations ? (
                        <div className="rounded-md bg-muted px-3 py-2.5 text-sm">
                          <p className="eyebrow mb-1 text-muted-foreground">Limitations</p>
                          {entry.limitations}
                        </div>
                      ) : null}
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                        {entry.url ? (
                          <a
                            href={entry.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-teal-ink underline underline-offset-4"
                          >
                            Open original
                            <ExternalLink className="size-3.5" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="italic">No link attached</span>
                        )}
                        <span>
                          {entry.status === "verified" && entry.verifiedBy
                            ? `Checked by ${entry.verifiedBy}${entry.verifiedOn ? ` on ${formatDay(entry.verifiedOn)}` : ""}`
                            : entry.origin === "seed"
                              ? "Listed by the project"
                              : "Added on this device"}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{isNew ? "Add evidence entry" : "Edit evidence entry"}</DialogTitle>
            <DialogDescription>
              Entries stay pending until someone has opened and read the original. Saved in this browser.
            </DialogDescription>
          </DialogHeader>
          {editing ? (
            <EvidenceForm
              key={editing.id}
              initial={editing}
              onCancel={() => setEditing(null)}
              onSave={(entry) => {
                actions.saveEvidence(entry);
                setTab(entry.category);
                setEditing(null);
                toast.success(isNew ? "Entry added" : "Entry updated", { description: STATUS_LABELS[entry.status] });
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription>“{pendingDelete?.title}” will be removed from the evidence centre.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep entry</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingDelete) actions.deleteEvidence(pendingDelete.id);
                setPendingDelete(null);
                toast("Entry deleted");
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
