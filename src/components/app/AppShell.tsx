import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { HardDrive, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { visibleModuleGroups } from "@/config/modules";
import { useAppData } from "@/state/app-data";
import { cn } from "@/lib/utils";
import { Mascot } from "./Mascot";
import { DataStatusBanner } from "./DataStatusBanner";

function Wordmark() {
  return (
    <Link to="/" className="group flex items-center gap-3 rounded-xl" aria-label="I’m Ready — Command Centre home">
      <Mascot size="sm" decorative />
      <span className="font-display text-xl font-semibold tracking-tight text-navy-foreground">
        I’m Ready<span className="text-gold">.</span>
      </span>
    </Link>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data } = useAppData();
  const groups = visibleModuleGroups(data.custom.hiddenModules);
  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <div key={g.id}>
          {g.id !== "home" && (
            <p className="mb-1.5 px-3 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-navy-muted/80">{g.label}</p>
          )}
          <ul className="space-y-1">
            {g.items.map((item) => {
              const active = item.to === "/" ? pathname === "/" : pathname === item.to || pathname.startsWith(`${item.to}/`);
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[0.95rem] font-bold transition-colors focus-visible:ring-[3px] focus-visible:ring-sidebar-ring focus-visible:outline-none",
                      active
                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-glow"
                        : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                    )}
                  >
                    <Icon className="size-5 shrink-0" aria-hidden />
                    <span className="min-w-0 truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

function LocalDataNote() {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-sidebar-accent/60 p-3 text-xs leading-relaxed text-navy-muted">
      <HardDrive className="mt-0.5 size-4 shrink-0 text-turquoise" aria-hidden />
      Your information is saved in this browser on this device only — no cloud, no accounts.
    </p>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen">
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-xl bg-primary px-4 py-3 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col bg-sidebar px-4 py-6 lg:flex" aria-label="Main">
        <div className="px-2">
          <Wordmark />
        </div>
        <div className="gold-rule my-6 opacity-60" aria-hidden />
        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto pr-1">
          <NavList />
        </nav>
        <div className="mt-4">
          <LocalDataNote />
        </div>
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-3 lg:hidden">
        <Wordmark />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="glass" size="icon" aria-label="Open menu">
              <Menu className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[85vw] max-w-sm overflow-y-auto border-sidebar-border bg-sidebar p-4 text-sidebar-foreground">
            <SheetHeader className="mb-4 text-left">
              <SheetTitle className="text-navy-foreground">Menu</SheetTitle>
              <SheetDescription className="text-navy-muted">Go to any part of I’m Ready.</SheetDescription>
            </SheetHeader>
            <nav aria-label="Main navigation">
              <NavList onNavigate={() => setOpen(false)} />
            </nav>
            <div className="mt-6">
              <LocalDataNote />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <div className="lg:pl-72">
        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-8 focus:outline-none sm:px-6 lg:px-10 lg:py-12">
          <DataStatusBanner />
          {children}
        </main>
        <footer className="mx-auto max-w-6xl px-4 pb-10 text-sm text-muted-foreground sm:px-6 lg:px-10">
          <div className="gold-rule mb-6 opacity-50" aria-hidden />
          <p>
            I’m Ready · Free preview version. Information stays in this browser on this device. No live AI, bank,
            or account connections are active.{" "}
            <Link to="/help" className="font-bold text-teal-ink underline underline-offset-4">
              Learn more
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}
