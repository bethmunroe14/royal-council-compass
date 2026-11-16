import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/app/PageHeader";
import { Notice } from "@/components/app/Notice";
import { PersonaAvatar, TONE_CLASSES } from "@/components/app/PersonaAvatar";
import { PERSONAS } from "@/features/council/personas";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/council/")({
  head: () => ({
    meta: [
      { title: "Royal AI Council — I’m Ready" },
      { name: "description", content: "Meet the 24 detective personas of the Royal AI Council, each with a specialty, personality and skills." },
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
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return PERSONAS;
    return PERSONAS.filter((p) =>
      [p.name, p.specialty, p.tagline, ...p.skills].join(" ").toLowerCase().includes(s),
    );
  }, [q]);

  return (
    <div>
      <PageHeader
        icon={Sparkles}
        eyebrow="Royal AI Council"
        title="Your Council of 24"
        description="Each member has a specialty — and any of them can help outside it. Open a member to chat."
      />
      <Notice variant="not-connected" title="Demo chat — live AI is not connected" className="mb-6">
        These are persona profiles, not 24 separate AI models. Chats use sample, role-based replies created on this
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
