import { useMemo, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Compass,
  Crown,
  ExternalLink,
  Globe2,
  LayoutDashboard,
  ListChecks,
  Palette,
  Plus,
  Receipt,
  SlidersHorizontal,
  Sparkles,
  Target,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Mascot } from "@/components/app/Mascot";
import { StatCard } from "@/components/app/StatCard";
import { DataGate } from "@/components/app/DataGate";
import { PersonaAvatar } from "@/components/app/PersonaAvatar";
import { useAppData, useNow } from "@/state/app-data";
import { PERSONAS } from "@/features/council/personas";
import { MODULES, getModule } from "@/config/modules";
import { safeExternalUrl } from "@/core/urls";
import { billStatus, billTotals } from "@/core/bills";
import { taskDueStatus } from "@/core/tasks";
import { reminderStatus } from "@/core/reminders";
import { daysUntil, formatDateTime, parseLocalDateTime, relativeDays } from "@/core/dates";
import { formatMoney } from "@/core/money";
import { createId } from "@/core/ids";
import { upsertById } from "@/core/collections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Queen Command Centre — I’m Ready" },
      {
        name: "description",
        content: "Your I’m Ready dashboard: today’s tasks, bills, reminders and the Royal AI Council at a glance.",
      },
      { property: "og:title", content: "Queen Command Centre — I’m Ready" },
      { property: "og:description", content: "Today’s tasks, bills, reminders and your Royal AI Council in one calm place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const FEATURED = ["cat-detective", "koi-fish-detective", "golden-retriever-detective", "hamster", "capybara", "dragon"];

function greeting(now: Date) {
  const h = now.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Home() {
  const { ready, data } = useAppData();
  const now = useNow();
  const name = data.settings.displayName.trim() || "Queen";
  const [experience, setExperience] = useState<"command" | "dashboard" | "world">("command");

  return (
    <div className="space-y-10">
      {/* Home Experience Switcher (founder-approved: AI Command Centre default, My Dashboard, Virtual World) */}
      <div
        role="group"
        aria-label="Home experience"
        className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-2 shadow-soft"
      >
        {[
          { id: "command" as const, label: "AI Command Centre", icon: Crown, badge: "Default" },
          { id: "dashboard" as const, label: "My Dashboard", icon: LayoutDashboard },
          { id: "world" as const, label: "Virtual World", icon: Globe2, badge: "Preview" },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = experience === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setExperience(tab.id)}
              className={
                active
                  ? "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-navy-foreground shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-none"
                  : "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-none"
              }
            >
              <Icon className={active ? "size-4 text-turquoise" : "size-4 text-teal-ink"} aria-hidden />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={
                    active
                      ? "rounded-full bg-turquoise/20 px-2 py-0.5 text-[0.7rem] font-bold text-turquoise"
                      : "rounded-full bg-tone-turquoise-soft px-2 py-0.5 text-[0.7rem] font-bold text-tone-turquoise"
                  }
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {experience === "world" ? (
        <section aria-labelledby="world-title" className="surface-aurora rounded-4xl px-6 py-10 sm:px-10 sm:py-14">
          <div className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
            <div>
              <Badge variant="info" className="mb-4">Planned experience · Preview concept</Badge>
              <h1 id="world-title" className="text-4xl font-semibold leading-tight sm:text-5xl">
                <span className="text-gradient-brand">I’m Ready Virtual World</span>
              </h1>
              <p className="mt-4 max-w-xl text-lg text-navy-muted">
                A calm, interactive space where your Royal AI Council, Character Studio, and daily hubs live together.
                The full 3D Virtual World is planned for a future phase — today you can visit the Council Room, build
                characters, or explore all Ecosystem Hubs.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button variant="hero" size="lg" asChild>
                  <Link to="/council">
                    <Sparkles /> Enter Council Room
                  </Link>
                </Button>
                <Button variant="glass" size="lg" asChild>
                  <Link to="/studio">
                    <Palette /> Character Studio
                  </Link>
                </Button>
                <Button variant="glass" size="lg" asChild>
                  <Link to="/explore">
                    <Compass /> Ecosystem Hubs
                  </Link>
                </Button>
              </div>
            </div>
            <div className="flex justify-center">
              <Mascot size="xl" showSlotLabel />
            </div>
          </div>
        </section>
      ) : (
        <>
      {/* Hero */}
      {experience === "command" && (
      <section
        aria-labelledby="hero-title"
        className="surface-aurora relative overflow-hidden rounded-4xl px-6 py-10 sm:px-10 sm:py-14"
      >
        <div className="relative grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/20 bg-navy-foreground/10 px-3 py-1 text-sm font-bold text-navy-foreground">
              <Sparkles className="size-4 text-gold" aria-hidden />
              {ready ? `${greeting(now)}, ${name}` : "Welcome"}
            </p>
            <h1 id="hero-title" className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
              <span className="text-gradient-brand">Queen Command Centre</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-navy-muted">
              Everything you need to feel ready — tasks, bills, reminders and your Royal AI Council — calm, clear and
              kept privately on this device.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="hero" size="lg" asChild>
                <Link to="/organizer">
                  <ListChecks /> Open my Organizer
                </Link>
              </Button>
              <Button variant="glass" size="lg" asChild>
                <Link to="/council">
                  <Sparkles /> Meet the Council
                </Link>
              </Button>
              <Button variant="glass" size="lg" asChild>
                <Link to="/explore">
                  <Compass /> All Ecosystem Hubs
                </Link>
              </Button>
            </div>
          </div>
          <div className="flex justify-center">
            <Mascot size="xl" showSlotLabel />
          </div>
        </div>
      </section>
      )}

      {experience === "dashboard" && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-teal-ink">My Dashboard</p>
            <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">
              {ready ? `${greeting(now)}, ${name}` : "My Dashboard"}
            </h1>
            <p className="mt-1 text-muted-foreground">Your tasks, goals, bills, reminders, and shortcuts at a glance.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild><Link to="/organizer"><ListChecks /> Organizer</Link></Button>
            <Button variant="outline" asChild><Link to="/goals"><Target /> Goals</Link></Button>
            <Button variant="outline" asChild><Link to="/bills"><Receipt /> Bills</Link></Button>
            <Button variant="outline" asChild><Link to="/reminders"><Bell /> Reminders</Link></Button>
            <Button variant="outline" asChild><Link to="/customize" hash="shortcuts"><SlidersHorizontal /> Shortcuts</Link></Button>
          </div>
        </div>
      )}

      <DataGate>
        <Dashboard />
      </DataGate>

      {experience === "command" && (
        <>
      {/* Council preview */}
      <section aria-labelledby="council-preview">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="council-preview" className="text-2xl font-semibold">
              Your Royal AI Council
            </h2>
            <p className="text-muted-foreground">Persona guides with a specialty each — demo chat, no live AI.</p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/council">
              See the whole Council <ArrowRight />
            </Link>
          </Button>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED.map((id) => {
            const p = PERSONAS.find((x) => x.id === id)!;
            return (
              <li key={p.id}>
                <Link
                  to="/council/$personaId"
                  params={{ personaId: p.id }}
                  className="surface-card flex items-center gap-4 p-4 transition-transform hover:-translate-y-0.5"
                >
                  <PersonaAvatar persona={p} />
                  <span className="min-w-0">
                    <span className="block font-display font-semibold">{p.name}</span>
                    <span className="block text-sm text-muted-foreground">{p.specialty}</span>
                  </span>
                  <ArrowRight className="ml-auto size-5 text-teal-ink" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* All sections */}
      <section aria-labelledby="all-sections">
        <h2 id="all-sections" className="mb-5 text-2xl font-semibold">
          Everything in I’m Ready
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.filter((n) => n.to !== "/").map((n) => {
            const Icon = n.icon;
            return (
              <li key={n.id}>
                <Link to={n.to} className="surface-card group flex h-full items-start gap-4 p-5 hover:border-turquoise">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-turquoise">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-display font-semibold group-hover:underline">{n.label}</span>
                    <span className="block text-sm text-muted-foreground">{n.blurb}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
        </>
      )}
        </>
      )}
    </div>
  );
}

type FocusItem = {
  key: string;
  kind: "Task" | "Bill" | "Reminder";
  title: string;
  when: string;
  status: "overdue" | "soon";
  to: "/organizer" | "/bills" | "/reminders";
  sort: number;
};

function Dashboard() {
  const { data, update } = useAppData();
  const now = useNow();
  const currency = data.settings.currency;
  const [quick, setQuick] = useState("");
  const [quickError, setQuickError] = useState<string | null>(null);

  const openTasks = data.tasks.filter((t) => !t.completed);
  const overdueTasks = openTasks.filter((t) => taskDueStatus(t, now) === "overdue").length;
  const activeGoals = data.goals.filter((g) => g.status === "active");
  const totals = billTotals(data.bills, now);
  const remSoon = data.reminders.filter((r) => ["overdue", "due-soon"].includes(reminderStatus(r, now)));

  const focus = useMemo<FocusItem[]>(() => {
    const items: FocusItem[] = [];
    for (const t of data.tasks) {
      const s = taskDueStatus(t, now);
      if ((s === "overdue" || s === "due-today") && t.dueDate) {
        const d = daysUntil(t.dueDate, now);
        items.push({ key: `t${t.id}`, kind: "Task", title: t.title, when: `Due ${relativeDays(d)}`, status: s === "overdue" ? "overdue" : "soon", to: "/organizer", sort: d });
      }
    }
    for (const b of data.bills) {
      const s = billStatus(b, now);
      if (s === "overdue" || s === "due-soon") {
        const d = daysUntil(b.dueDate, now);
        items.push({ key: `b${b.id}`, kind: "Bill", title: `${b.name} · ${formatMoney(b.amountCents, currency)}`, when: `Due ${relativeDays(d)}`, status: s === "overdue" ? "overdue" : "soon", to: "/bills", sort: d });
      }
    }
    for (const r of data.reminders) {
      const s = reminderStatus(r, now);
      if (s === "overdue" || s === "due-soon") {
        const d = Math.floor((parseLocalDateTime(r.dueAt).getTime() - now.getTime()) / 86_400_000);
        items.push({ key: `r${r.id}`, kind: "Reminder", title: r.title, when: formatDateTime(r.dueAt), status: s === "overdue" ? "overdue" : "soon", to: "/reminders", sort: d });
      }
    }
    return items.sort((a, b) => a.sort - b.sort).slice(0, 8);
  }, [data.tasks, data.bills, data.reminders, now, currency]);

  const addQuick = (e: FormEvent) => {
    e.preventDefault();
    const title = quick.trim();
    if (!title) {
      setQuickError("Type a task first.");
      return;
    }
    update((d) => ({
      ...d,
      tasks: upsertById(d.tasks, {
        id: createId(),
        title,
        notes: "",
        dueDate: null,
        priority: "medium",
        category: "Personal",
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
      }),
    }));
    setQuick("");
    setQuickError(null);
    toast.success("Task added to your Organizer");
  };

  return (
    <div className="space-y-8">
      {data.custom.shortcuts.length > 0 && (
        <section aria-labelledby="shortcuts-home-title" className="surface-card p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="shortcuts-home-title" className="text-lg font-semibold">Your shortcuts</h2>
            <Link to="/customize" hash="shortcuts" className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-ink hover:underline">
              <SlidersHorizontal className="size-4" aria-hidden /> Edit shortcuts
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.custom.shortcuts.map((s) => {
              if (s.kind === "module") {
                const mod = getModule(s.target);
                if (!mod) return null;
                const Icon = mod.icon;
                return (
                  <Button key={s.id} variant="outline" asChild>
                    <Link to={mod.to}><Icon /> {s.label}</Link>
                  </Button>
                );
              }
              const href = safeExternalUrl(s.target);
              if (!href) return null;
              return (
                <Button key={s.id} variant="outline" asChild>
                  <a href={href} target="_blank" rel="noopener noreferrer"><ExternalLink /> {s.label}</a>
                </Button>
              );
            })}
          </div>
        </section>
      )}

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={ListChecks} label="Open tasks" value={openTasks.length} hint={overdueTasks ? `${overdueTasks} overdue` : "Nothing overdue"} tone={overdueTasks ? "danger" : "default"} />
        <StatCard icon={Target} label="Active goals" value={activeGoals.length} hint={data.goals.length ? `${data.goals.length} total saved` : "Add a goal anytime"} />
        <StatCard icon={Receipt} label="Unpaid bills" value={formatMoney(totals.unpaidCents, currency)} hint={totals.overdueCount ? `${totals.overdueCount} overdue` : `${totals.unpaidCount} unpaid`} tone={totals.overdueCount ? "danger" : "default"} />
        <StatCard icon={Bell} label="Reminders due soon" value={remSoon.length} hint="Within 24 hours or overdue" tone={remSoon.length ? "warning" : "default"} />
        <StatCard icon={Briefcase} label="Saved opportunities" value={data.opportunities.length} hint="Work & Income Finder" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="focus-title" className="surface-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock className="size-5 text-teal-ink" aria-hidden />
            <h2 id="focus-title" className="text-xl font-semibold">
              Today’s focus
            </h2>
          </div>
          {focus.length === 0 ? (
            <div className="flex items-center gap-3 rounded-2xl bg-success-soft p-4 text-success">
              <CheckCircle2 className="size-6 shrink-0" aria-hidden />
              <p className="font-bold">All clear — nothing overdue or due soon. You’re ready.</p>
            </div>
          ) : (
            <ul className="divide-y">
              {focus.map((f) => (
                <li key={f.key}>
                  <Link to={f.to} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-2 py-3 hover:bg-muted">
                    <Badge variant={f.status === "overdue" ? "danger" : "warning"}>
                      {f.status === "overdue" ? "Overdue" : "Due soon"}
                    </Badge>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{f.kind}</span>
                    <span className="min-w-0 flex-1 font-bold">{f.title}</span>
                    <span className="text-sm text-muted-foreground">{f.when}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="quick-title" className="surface-card p-6">
          <h2 id="quick-title" className="text-xl font-semibold">
            Quick add a task
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Add details like due date later in the Organizer.</p>
          <form onSubmit={addQuick} className="mt-4 space-y-3" noValidate>
            <label htmlFor="quick-task" className="sr-only">
              Task
            </label>
            <Input
              id="quick-task"
              value={quick}
              onChange={(e) => setQuick(e.target.value)}
              placeholder="e.g. Call the pharmacy"
              className="min-h-11 rounded-xl text-base"
              maxLength={300}
              aria-invalid={quickError ? true : undefined}
              aria-describedby={quickError ? "quick-err" : undefined}
            />
            {quickError && (
              <p id="quick-err" className="text-sm font-bold text-destructive">
                {quickError}
              </p>
            )}
            <Button type="submit" className="w-full">
              <Plus /> Add task
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
