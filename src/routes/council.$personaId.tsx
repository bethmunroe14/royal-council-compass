import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Headphones, Heart, Mic, Radio, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Notice } from "@/components/app/Notice";
import { NativeSelect } from "@/components/app/fields";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { DataGate } from "@/components/app/DataGate";
import { PersonaAvatar, TONE_CLASSES } from "@/components/app/PersonaAvatar";
import { getPersona, type Persona } from "@/features/council/personas";
import { CUSTOM_PERSONA_PREFIX, type CouncilMember } from "@/features/council/roster";
import { useCouncil } from "@/state/council";
import { generateDemoReply, generateHandoffReply, type DemoReply } from "@/features/council/replies";
import { useAppData } from "@/state/app-data";
import { createId } from "@/core/ids";
import type { ChatMessage } from "@/core/schema";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/council/$personaId")({
  loader: ({ params }) => {
    // Owner-added members live in this browser only, so they are resolved in the component.
    if (!getPersona(params.personaId) && !params.personaId.startsWith(CUSTOM_PERSONA_PREFIX)) throw notFound();
    return { personaId: params.personaId };
  },
  head: ({ loaderData }) => {
    const p = loaderData ? getPersona(loaderData.personaId) : undefined;
    const title = p ? `${p.name} · ${p.specialty} — Royal AI Council` : "Council member — I’m Ready";
    const desc = p ? `${p.name}: ${p.personality}` : "A Royal AI Council persona.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: PersonaPage,
  notFoundComponent: () => (
    <div className="py-12 text-center">
      <h1 className="text-2xl font-semibold">That Council member isn’t on the roster</h1>
      <Button asChild className="mt-6">
        <Link to="/council">Back to the Council</Link>
      </Button>
    </div>
  ),
});

const QUICK_PROMPTS = [
  "Help me plan my day",
  "I need help with my bills",
  "Remind me about an appointment",
  "I’m feeling stressed",
];

function MissingMember() {
  return (
    <div className="py-12 text-center">
      <h1 className="text-2xl font-semibold">That Council member isn’t on the roster</h1>
      <p className="mt-2 text-muted-foreground">Members you add are saved in this browser only.</p>
      <Button asChild className="mt-6">
        <Link to="/council">Back to the Council</Link>
      </Button>
    </div>
  );
}

function PersonaPage() {
  const { personaId } = Route.useLoaderData();
  return (
    <DataGate>
      <PersonaView personaId={personaId} />
    </DataGate>
  );
}

function PersonaView({ personaId }: { personaId: string }) {
  const council = useCouncil();
  const persona = council.get(personaId);
  if (!persona) return <MissingMember />;
  const t = TONE_CLASSES[persona.tone];

  return (
    <div className="surface-council-room p-5 sm:p-8">
      <Link to="/council" className="mb-6 inline-flex min-h-11 items-center gap-2 font-bold text-teal-ink hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> All Council members
      </Link>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside aria-labelledby="persona-name" className="surface-card h-fit p-6">
          <PersonaAvatar persona={persona} size="lg" />
          <h1 id="persona-name" className="mt-4 text-2xl font-semibold">
            {persona.name}
          </h1>
          <p className={cn("font-bold", t.text)}>{persona.specialty}</p>
          <p className="mt-2 text-sm italic text-muted-foreground">“{persona.tagline}”</p>
          {persona.archived && (
            <p className="mt-3 rounded-xl bg-muted p-2 text-sm font-bold text-muted-foreground">Archived — restore in Customize to show on the roster.</p>
          )}
          <h2 className="mt-5 text-sm font-bold uppercase tracking-wider text-muted-foreground">Personality</h2>
          <p className="mt-1 text-sm">{persona.personality}</p>
          {persona.description && (
            <>
              <h2 className="mt-5 text-sm font-bold uppercase tracking-wider text-muted-foreground">About</h2>
              <p className="mt-1 whitespace-pre-wrap text-sm">{persona.description}</p>
            </>
          )}
          <h2 className="mt-5 text-sm font-bold uppercase tracking-wider text-muted-foreground">Skills</h2>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {persona.skills.map((s) => (
              <li key={s} className={cn("rounded-full px-2.5 py-1 text-xs font-bold", t.tile, t.text)}>
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-xl bg-muted p-3 text-sm text-muted-foreground">
            Any Council member can help outside their specialty. Use “Invite a Council member” to see how a
            collaboration would look.
          </p>
          {persona.related && (
            <Button variant="outline" asChild className="mt-4 w-full">
              <Link to={persona.related.to}>
                {persona.related.label} <ArrowRight />
              </Link>
            </Button>
          )}
        </aside>

        <ChatPanel key={persona.id} persona={persona} />
      </div>
    </div>
  );
}

function ChatPanel({ persona }: { persona: CouncilMember }) {
  const { data, update } = useAppData();
  const council = useCouncil();
  const messages = data.chats[persona.id] ?? [];
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lastReply, setLastReply] = useState<DemoReply | null>(null);
  const [helperId, setHelperId] = useState("");
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const append = (msgs: ChatMessage[]) =>
    update((d) => ({ ...d, chats: { ...d.chats, [persona.id]: [...(d.chats[persona.id] ?? []), ...msgs] } }));

  const send = (raw: string) => {
    const value = raw.trim();
    if (!value) {
      setError("Type a message first.");
      return;
    }
    if (value.length > 2000) {
      setError("Please keep messages under 2,000 characters.");
      return;
    }
    const turn = messages.filter((m) => m.role === "user").length;
    const reply = generateDemoReply(persona, value, turn);
    const now = new Date().toISOString();
    append([
      { id: createId(), role: "user", personaId: null, text: value, createdAt: now },
      { id: createId(), role: "persona", personaId: persona.id, text: reply.text, createdAt: now },
    ]);
    setLastReply(reply);
    setText("");
    setError(null);
    if (reply.suggestedHelperId) setHelperId(reply.suggestedHelperId);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  const invite = (id: string) => {
    const helper = council.get(id);
    if (!helper) return;
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.text;
    const now = new Date().toISOString();
    append([
      {
        id: createId(),
        role: "system",
        personaId: null,
        text: `Demo handoff: you invited ${helper.name}. No separate AI is running — this is a sample of how ${helper.name} would respond.`,
        createdAt: now,
      },
      { id: createId(), role: "persona", personaId: helper.id, text: generateHandoffReply(helper, lastUser), createdAt: now },
    ]);
    setLastReply(null);
  };

  const helper = helperId ? council.get(helperId) : undefined;

  return (
    <section aria-labelledby="chat-title" className="surface-card flex min-h-[560px] flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <h2 id="chat-title" className="text-lg font-semibold">
          Chat with {persona.name}
        </h2>
        <ConfirmDialog
          trigger={
            <Button variant="ghost" size="sm" disabled={messages.length === 0}>
              <Trash2 /> Clear chat
            </Button>
          }
          title="Clear this chat?"
          description={`All messages with ${persona.name} will be removed from this device.`}
          confirmLabel="Clear chat"
          onConfirm={() => {
            update((d) => {
              const chats = { ...d.chats };
              delete chats[persona.id];
              return { ...d, chats };
            });
            setLastReply(null);
          }}
        />
      </div>

      <Notice variant="not-connected" title="Demo replies — live AI not connected" className="mx-5 mt-4">
        Replies are sample messages written for {persona.name}’s role and created instantly on this device. They are
        not from an AI model and aren’t professional advice.
      </Notice>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label={`Conversation with ${persona.name}`}
        className="flex-1 space-y-4 overflow-y-auto px-5 py-5"
        style={{ maxHeight: "60vh" }}
      >
        <Bubble persona={persona} text={persona.greeting} />
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex justify-end">
              <p className="council-question-bubble max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md px-4 py-3 font-medium">
                <span className="sr-only">You: </span>
                {m.text}
              </p>
            </div>
          ) : m.role === "system" ? (
            <p key={m.id} className="mx-auto max-w-lg rounded-full bg-tone-purple-soft px-4 py-2 text-center text-xs font-bold text-tone-purple">
              {m.text}
            </p>
          ) : (
            <Bubble key={m.id} persona={council.get(m.personaId ?? "") ?? persona} text={m.text} />
          ),
        )}
      </div>

      {lastReply && (lastReply.action || lastReply.isEmergency) && (
        <div className="flex flex-wrap gap-2 border-t bg-muted/50 px-5 py-3">
          {lastReply.isEmergency && (
            <Button variant="destructive" asChild size="sm">
              <a href="tel:911">Call 911</a>
            </Button>
          )}
          {lastReply.action && (
            <Button variant="outline" size="sm" asChild>
              <Link to={lastReply.action.to}>
                {lastReply.action.label} <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
      )}

      <div className="space-y-3 border-t px-5 py-4">
        <div className="flex flex-wrap gap-2" aria-label="Suggested messages">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => send(p)}
              className="min-h-9 rounded-full border bg-card px-3 text-sm font-bold hover:border-turquoise hover:bg-accent"
            >
              {p}
            </button>
          ))}
        </div>
        <form onSubmit={onSubmit} className="flex items-end gap-2" noValidate>
          <div className="flex-1">
            <label htmlFor="chat-input" className="sr-only">
              Message {persona.name}
            </label>
            <Textarea
              id="chat-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(text);
                }
              }}
              rows={2}
              placeholder={`Message ${persona.name}…`}
              className="min-h-12 resize-none rounded-xl bg-card text-base"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "chat-err" : "chat-hint"}
            />
          </div>
          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            className="size-12 rounded-full bg-council-pink text-navy-foreground shadow-soft hover:bg-council-pink/90"
          >
            <Heart className="size-5 fill-current" aria-hidden />
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2 pt-1" aria-label="Voice mode controls (not connected)">
          <Button type="button" size="sm" disabled className="rounded-full bg-council-blue text-navy-foreground opacity-65">
            <Radio className="size-4" aria-hidden /> Hear Me
          </Button>
          <Button type="button" size="sm" disabled className="rounded-full bg-council-pink text-navy-foreground opacity-65">
            <Mic className="size-4" aria-hidden /> Listen to Me
          </Button>
          <Button type="button" size="sm" disabled className="rounded-full bg-council-blue text-navy-foreground opacity-65">
            <Headphones className="size-4" aria-hidden /> Talk to Me, Love
          </Button>
          <span className="text-xs text-muted-foreground">Voice modes not connected in this free version.</span>
        </div>
        {error ? (
          <p id="chat-err" className="text-sm font-bold text-destructive">
            {error}
          </p>
        ) : (
          <p id="chat-hint" className="text-xs text-muted-foreground">
            Enter to send · Shift + Enter for a new line · Chats are saved in this browser only.
          </p>
        )}

        <div className="space-y-2.5 rounded-xl bg-muted/60 p-3">
          <div>
            <label htmlFor="helper-select" className="mb-1 block text-sm font-bold">
              Invite a Council member to help
            </label>
            <NativeSelect id="helper-select" value={helperId} onChange={(e) => setHelperId(e.target.value)}>
              <option value="">Choose a member…</option>
              {council.active.filter((p) => p.id !== persona.id).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.specialty}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="navy" disabled={!helper} onClick={() => helper && invite(helper.id)}>
              <UserPlus /> Invite (demo)
            </Button>
            {helper && (
              <Button variant="ghost" asChild>
                <Link to="/council/$personaId" params={{ personaId: helper.id }}>
                  Open {helper.name.split(" ")[0]}’s chat
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Bubble({ persona, text }: { persona: Persona & { imageDataUrl?: string | null | undefined }; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <PersonaAvatar persona={persona} size="sm" />
      <div className="max-w-[85%]">
        <p className="mb-1 text-xs font-bold text-muted-foreground">
          {persona.name} <span className="font-normal">· demo reply</span>
        </p>
        <p className="whitespace-pre-wrap rounded-2xl rounded-tl-md border bg-card px-4 py-3">{text}</p>
      </div>
    </div>
  );
}
