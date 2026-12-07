import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Columns3, Heart, MessageCircle, Users, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/app/PageHeader";
import { Notice } from "@/components/app/Notice";
import { DataGate } from "@/components/app/DataGate";
import { PersonaAvatar, TONE_CLASSES } from "@/components/app/PersonaAvatar";
import { useCouncil } from "@/state/council";
import {
  MAX_MEETING_MEMBERS,
  meetingAnswers,
  pickSmartMember,
  validateMeetingSelection,
  type MeetingAnswer,
  type MeetingMode,
} from "@/features/council/meeting";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/council/meeting")({
  head: () => ({
    meta: [
      { title: "Council Meeting — I’m Ready" },
      { name: "description", content: "Ask one question and hear from several Royal AI Council personas, compare answers, or let I’m Ready pick a member." },
      { property: "og:title", content: "Council Meeting — I’m Ready" },
      { property: "og:description", content: "One question, many Council personas — demo replies made on your device." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MeetingPage,
});

const MODES: { id: MeetingMode | "one"; label: string; hint: string; icon: typeof Users }[] = [
  { id: "one", label: "Choose one", hint: "A normal conversation with one member", icon: MessageCircle },
  { id: "together", label: "All together", hint: "Ask once, several members answer", icon: Users },
  { id: "compare", label: "Compare answers", hint: "See answers side by side", icon: Columns3 },
  { id: "smart", label: "Smart pick", hint: "I’m Ready chooses the best fit", icon: Wand2 },
];

function MeetingPage() {
  return (
    <div className="surface-council-room p-5 sm:p-8">
      <PageHeader
        icon={Users}
        eyebrow="Royal AI Council"
        title="Council meeting"
        description="Talk to one member, bring several together, compare their answers, or let I’m Ready choose."
      />
      <Notice variant="not-connected" title="Demo only — no live AI is connected" className="mb-6">
        Every answer is a sample written on this device from each member’s profile. No AI model is running, and
        meeting answers aren’t saved — they clear when you leave this page.
      </Notice>
      <DataGate>
        <Meeting />
      </DataGate>
    </div>
  );
}

function Meeting() {
  const council = useCouncil();
  const [mode, setMode] = useState<MeetingMode | "one">("together");
  const [selected, setSelected] = useState<string[]>(() => council.active.slice(0, 3).map((m) => m.id));
  const [question, setQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<MeetingAnswer[]>([]);
  const [asked, setAsked] = useState("");
  const [reason, setReason] = useState<string | null>(null);

  const toggle = (id: string) => {
    setError(null);
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const ask = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "one") return;
    const q = question.trim();
    if (!q) return setError("Type a question first.");
    if (q.length > 1000) return setError("Keep the question under 1,000 characters.");
    if (mode === "smart") {
      const pick = pickSmartMember(q, council.all);
      if (!pick) return setError("Every Council member is archived. Restore one in Customize first.");
      setAnswers(meetingAnswers(q, council.all, [pick.member.id]));
      setReason(pick.reason);
    } else {
      const err = validateMeetingSelection(mode, selected);
      if (err) return setError(err);
      setAnswers(meetingAnswers(q, council.all, selected));
      setReason(null);
    }
    setAsked(q);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-3 text-lg font-semibold">How should the Council help?</legend>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODES.map((m) => (
            <label
              key={m.id}
              className={cn(
                "flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl border-2 bg-card p-4 focus-within:ring-2 focus-within:ring-ring",
                mode === m.id ? "border-primary" : "border-border",
              )}
            >
              <input
                type="radio"
                name="meeting-mode"
                value={m.id}
                checked={mode === m.id}
                onChange={() => {
                  setMode(m.id);
                  setAnswers([]);
                  setError(null);
                }}
                className="mt-1 size-4 accent-primary"
              />
              <span>
                <span className="flex items-center gap-2 font-bold">
                  <m.icon className="size-4" aria-hidden /> {m.label}
                </span>
                <span className="text-sm text-muted-foreground">{m.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {mode === "one" ? (
        <section aria-labelledby="one-title">
          <h2 id="one-title" className="mb-3 text-lg font-semibold">Pick a member to chat with</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {council.active.map((p) => (
              <li key={p.id}>
                <Link
                  to="/council/$personaId"
                  params={{ personaId: p.id }}
                  className="flex min-h-11 items-center gap-3 rounded-2xl border bg-card p-3 hover:border-primary"
                >
                  <PersonaAvatar persona={p} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{p.name}</span>
                    <span className={cn("block text-sm", TONE_CLASSES[p.tone].text)}>{p.specialty}</span>
                  </span>
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <form onSubmit={ask} className="space-y-5" noValidate>
          {mode !== "smart" && (
            <fieldset>
              <legend className="mb-1 text-lg font-semibold">Who joins the meeting?</legend>
              <p className="mb-3 text-sm text-muted-foreground">
                {selected.length} chosen · {mode === "compare" ? "2" : "1"} to {MAX_MEETING_MEMBERS} members
              </p>
              <div className="flex flex-wrap gap-2">
                {council.active.map((p) => {
                  const on = selected.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(p.id)}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-3 py-1 text-sm font-bold",
                        on ? "border-primary bg-accent" : "border-border bg-card",
                      )}
                    >
                      <span aria-hidden>{p.emoji}</span> {p.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}
          <div>
            <label htmlFor="meeting-q" className="mb-1 block text-lg font-semibold">
              Your question
            </label>
            <Textarea
              id="meeting-q"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="e.g. How do I get my bills organised this month?"
              className="rounded-xl bg-card text-base"
              aria-invalid={!!error}
              aria-describedby={error ? "meeting-error" : undefined}
            />
            {error && (
              <p id="meeting-error" role="alert" className="mt-1 text-sm font-bold text-destructive">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" size="lg" className="bg-council-purple text-navy-foreground hover:bg-council-purple/90">
            <Heart className="size-4 fill-current text-council-pink" aria-hidden />
            {mode === "smart" ? "Find the best member" : mode === "compare" ? "Compare answers" : "Ask the Council"}
          </Button>
        </form>
      )}

      {mode !== "one" && answers.length > 0 && (
        <section aria-labelledby="answers-title" aria-live="polite">
          <h2 id="answers-title" className="mb-1 text-lg font-semibold">
            Sample answers to “{asked.length > 80 ? `${asked.slice(0, 80)}…` : asked}”
          </h2>
          {reason && <p className="mb-3 text-sm text-muted-foreground">{reason}</p>}
          <ul className={cn("grid gap-4", mode === "compare" ? "md:grid-cols-2 xl:grid-cols-3" : "")}>
            {answers.map(({ member, reply }) => (
              <li key={member.id} className="surface-card flex flex-col p-5">
                <div className="mb-3 flex items-center gap-3">
                  <PersonaAvatar persona={member} size="sm" />
                  <div>
                    <p className="font-bold">{member.name}</p>
                    <p className={cn("text-sm", TONE_CLASSES[member.tone].text)}>{member.specialty}</p>
                  </div>
                </div>
                <p className={cn(reply.isEmergency && "font-bold text-destructive")}>{reply.text}</p>
                <div className="mt-auto flex flex-wrap gap-3 pt-4">
                  {reply.action && (
                    <Link to={reply.action.to} className="font-bold text-teal-ink hover:underline">
                      {reply.action.label}
                    </Link>
                  )}
                  <Link to="/council/$personaId" params={{ personaId: member.id }} className="font-bold text-teal-ink hover:underline">
                    Keep chatting with {member.name}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
