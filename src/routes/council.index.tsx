import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search, SlidersHorizontal, Sparkles, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/app/PageHeader";
import { Notice } from "@/components/app/Notice";
import { PersonaAvatar, TONE_CLASSES } from "@/components/app/PersonaAvatar";
import { useCouncil } from "@/state/council";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/council/")({
  head: () => ({
    meta: [
      { title: "Royal AI Council — I’m Ready" },
      { name: "description", content: "Meet the detective personas of the Royal AI Council, each with a specialty, personality and skills." },
      { property: "og:title", content: "Royal AI Council — I’m Ready" },
      { property: "og:description", content: "24 friendly detective personas, each with their own specialty." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CouncilPage,
});

function CouncilPage() {
  const [q, setQ] = useState("");
  const council = useCouncil();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return council.active;
    return council.active.filter((p) =>
      [p.name, p.specialty, p.tagline, ...p.skills].join(" ").toLowerCase().includes(s),
    );
  }, [q, council.active]);

  return (
    <div className="surface-council-room p-5 sm:p-8">
      <PageHeader
        icon={Sparkles}
        eyebrow="Royal AI Council"
        title="Your Royal AI Council"
        description={`${council.active.length} members — the original 24 plus any you add. Each has a specialty, and any of them can help outside it.`}
        actions={
          <>
            <Button asChild className="bg-council-purple text-navy-foreground hover:bg-council-purple/90">
              <Link to="/council/meeting">
                <Users /> Talk to Council
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/customize" hash="council">
                <UserPlus /> Add a member
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/customize" hash="council">
                <SlidersHorizontal /> Reorder or archive
              </Link>
            </Button>
          </>
        }
      />
      <Notice variant="not-connected" title="Demo chat — live AI is not connected" className="mb-6">
        These are persona profiles, not separate AI models. Chats use sample, role-based replies created on this
        device. Live AI would need a separately available free model or service, which hasn’t been connected.
      </Notice>

      <div className="relative mb-6 max-w-md">
        <label htmlFor="council-search" className="sr-only">
          Search the Council
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          id="council-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, specialty or skill"
          className="min-h-11 rounded-xl pl-10 text-base"
        />
      </div>

      <p className="sr-only" role="status">
        {list.length} Council members shown
      </p>

      {list.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-muted-foreground">
          No Council member matches “{q}”. Try “money”, “sleep” or “safety”.
        </p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <li key={p.id}>
              <article className="surface-card flex h-full flex-col p-5">
                <div className="flex items-start gap-4">
                  <PersonaAvatar persona={p} />
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold">{p.name}</h2>
                    {p.source === "custom" && <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Added by you</span>}
                    <p className={cn("text-sm font-bold", TONE_CLASSES[p.tone].text)}>{p.specialty}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm italic text-muted-foreground">“{p.tagline}”</p>
                <p className="mt-2 text-sm">{p.personality}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${p.name} skills`}>
                  {p.skills.slice(0, 3).map((s) => (
                    <li key={s} className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                      {s}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/council/$personaId"
                  params={{ personaId: p.id }}
                  className="mt-auto inline-flex min-h-11 items-center gap-2 pt-4 font-bold text-teal-ink hover:underline"
                >
                  Chat with {p.name} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
