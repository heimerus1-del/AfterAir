import { Link } from "@tanstack/react-router";
import { FlaskConical, Menu, TriangleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated, useWorkspace } from "@/hooks/use-app-state";
import { actions, wasLastSaveStored } from "@/services/app-store";
import { Logo } from "./Logo";
import { NAV_ITEMS } from "./nav-items";
import { WorkspaceSwitch } from "./WorkspaceSwitch";

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-8 bg-sidebar px-4 py-6 text-sidebar-foreground">
      <Link to="/" onClick={onNavigate} className="rounded-md px-2" aria-label="AfterAir home">
        <Logo tone="light" />
      </Link>
      <nav aria-label="Main" className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            activeProps={{ className: "bg-sidebar-accent text-sidebar-foreground font-medium shadow-[inset_2px_0_0_var(--teal)]" }}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-5">
        <WorkspaceSwitch />
        <p className="border-t border-sidebar-border pt-4 text-xs leading-relaxed text-sidebar-foreground/60">
          AfterAir records what you report. It does not diagnose, and it is not a medical device. Your
          records stay in this browser.
        </p>
      </div>
    </div>
  );
}

function DemoBanner() {
  return (
    <div className="no-print border-b border-amber/50 bg-amber-soft text-amber-ink" role="status">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 sm:px-8">
        <p className="flex min-w-0 items-start gap-2 text-sm">
          <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">Synthetic demonstration data.</strong> These records describe no
            real person.
          </span>
        </p>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 border-amber-ink/30 bg-transparent text-amber-ink hover:bg-amber/20 hover:text-amber-ink"
          onClick={() => actions.setMode("personal")}
        >
          Use my records
        </Button>
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading your records">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-10 w-2/3 max-w-md" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-xl" />
    </div>
  );
}

/** Frame for every page after the landing page: navigation, demo banner and content width. */
export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const hydrated = useHydrated();
  const { isDemo } = useWorkspace();

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="no-print fixed inset-y-0 left-0 hidden w-64 lg:block">
        <SidebarContent />
      </aside>

      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 lg:hidden">
        <Link to="/" aria-label="AfterAir home">
          <Logo tone="light" />
        </Link>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              aria-label="Open menu"
            >
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Navigate between AfterAir pages</SheetDescription>
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>

      {hydrated && isDemo ? <DemoBanner /> : null}
      {hydrated && !wasLastSaveStored() ? (
        <div className="no-print flex items-start gap-2 border-b border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive sm:px-8" role="alert">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          This browser refused to save your last change. Private browsing or full storage can cause this.
        </div>
      ) : null}

      <main className="print-plain mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
        {hydrated ? children : <PageSkeleton />}
      </main>
    </div>
  );
}
