import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Settings, Sparkles, UserCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/app/PageHeader";
import { DataGate } from "@/components/app/DataGate";
import { Notice } from "@/components/app/Notice";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData } from "@/state/app-data";
import {
  COMMUNICATION_STYLES,
  LEARNING_PREFERENCES,
  PACE_PREFERENCES,
  type CommunicationStyle,
  type LearningPreference,
  type PacePreference,
} from "@/core/schema";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — I’m Ready" },
      { name: "description", content: "Set how you prefer I’m Ready’s AI assistance to communicate, teach and support you — without changing the app layout." },
      { property: "og:title", content: "My Profile — I’m Ready" },
      { property: "og:description", content: "Your personal assistance preferences, saved privately on this device." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

const COMM_LABELS: Record<CommunicationStyle, string> = {
  "clear-short": "Clear and short",
  "step-by-step": "Step-by-step checklists",
  "warm-encouraging": "Warm and encouraging",
  detailed: "Detailed explanations",
};

const LEARN_LABELS: Record<LearningPreference, string> = {
  visual: "Visual examples and summaries",
  demonstrations: "Step-by-step demonstrations",
  reading: "Reading and written notes",
  "hands-on": "Hands-on practice",
  listening: "Audio and spoken explanations (when available)",
};

const PACE_LABELS: Record<PacePreference, string> = {
  steady: "Steady everyday pace",
  gentle: "Gentle pace with extra time and reminders",
  quick: "Quick and direct",
};

function ProfilePage() {
  return (
    <div>
      <PageHeader
        icon={UserCircle2}
        eyebrow="My Profile"
        title="How I’m Ready helps you"
        description="Save how you think, learn and prefer to be supported. Everything stays in this browser on this device."
        actions={
          <Button variant="outline" asChild>
            <Link to="/settings"><Settings /> Accessibility & Settings</Link>
          </Button>
        }
      />
      <Notice variant="info" title="One app, one design, personalized assistance" className="mb-6">
        Your profile never changes I’m Ready’s menus, layout or design. It records how you want AI assistance to adapt
        its tone, pace and explanations to you. Right now, Council replies are local demo messages; live AI is not connected.
      </Notice>
      <DataGate>
        <ProfileForm />
      </DataGate>
    </div>
  );
}

function ProfileForm() {
  const { data, update } = useAppData();
  const [displayName, setDisplayName] = useState(data.settings.displayName);
  const [communicationStyle, setCommunicationStyle] = useState<CommunicationStyle>(data.profile.communicationStyle);
  const [learningPreference, setLearningPreference] = useState<LearningPreference>(data.profile.learningPreference);
  const [pace, setPace] = useState<PacePreference>(data.profile.pace);
  const [focusAreas, setFocusAreas] = useState(data.profile.focusAreas);
  const [strengths, setStrengths] = useState(data.profile.strengths);
  const [supportNotes, setSupportNotes] = useState(data.profile.supportNotes);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    setDisplayName(data.settings.displayName);
    setCommunicationStyle(data.profile.communicationStyle);
    setLearningPreference(data.profile.learningPreference);
    setPace(data.profile.pace);
    setFocusAreas(data.profile.focusAreas);
    setStrengths(data.profile.strengths);
    setSupportNotes(data.profile.supportNotes);
  }, [data.settings.displayName, data.profile]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = displayName.trim();
    if (!name) return setError("Type the name you’d like I’m Ready to call you.");
    setError(undefined);
    update((d) => ({
      ...d,
      settings: { ...d.settings, displayName: name },
      profile: {
        communicationStyle,
        learningPreference,
        pace,
        focusAreas: focusAreas.trim(),
        strengths: strengths.trim(),
        supportNotes: supportNotes.trim(),
      },
    }));
    toast.success("Profile saved on this device");
  };

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="surface-card space-y-6 p-6" noValidate>
        <Field label="Name you’d like to be called" required error={error}>
          {(p) => <Input {...p} value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputClass} maxLength={60} />}
        </Field>

        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Communication style">
            {(p) => (
              <NativeSelect {...p} value={communicationStyle} onChange={(e) => setCommunicationStyle(e.target.value as CommunicationStyle)}>
                {COMMUNICATION_STYLES.map((c) => <option key={c} value={c}>{COMM_LABELS[c]}</option>)}
              </NativeSelect>
            )}
          </Field>
          <Field label="Learning preference">
            {(p) => (
              <NativeSelect {...p} value={learningPreference} onChange={(e) => setLearningPreference(e.target.value as LearningPreference)}>
                {LEARNING_PREFERENCES.map((l) => <option key={l} value={l}>{LEARN_LABELS[l]}</option>)}
              </NativeSelect>
            )}
          </Field>
          <Field label="Pace">
            {(p) => (
              <NativeSelect {...p} value={pace} onChange={(e) => setPace(e.target.value as PacePreference)}>
                {PACE_PREFERENCES.map((x) => <option key={x} value={x}>{PACE_LABELS[x]}</option>)}
              </NativeSelect>
            )}
          </Field>
        </div>

        <Field label="Current focus areas & goals" hint="Optional. What matters most to you right now?">
          {(p) => <Textarea {...p} value={focusAreas} onChange={(e) => setFocusAreas(e.target.value)} rows={2} maxLength={600} className="rounded-xl bg-card text-base" placeholder="e.g. Staying on top of bills, finding flexible income, protecting energy" />}
        </Field>
        <Field label="Strengths & talents" hint="Optional. Things you’re good at or enjoy.">
          {(p) => <Textarea {...p} value={strengths} onChange={(e) => setStrengths(e.target.value)} rows={2} maxLength={600} className="rounded-xl bg-card text-base" />}
        </Field>
        <Field label="Support & memory notes" hint="Optional. Reminders, repetition, or accommodations that help you.">
          {(p) => <Textarea {...p} value={supportNotes} onChange={(e) => setSupportNotes(e.target.value)} rows={3} maxLength={1000} className="rounded-xl bg-card text-base" />}
        </Field>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg"><Check /> Save profile</Button>
          <Button variant="outline" asChild>
            <Link to="/council"><Sparkles /> Visit the Royal AI Council <ArrowRight /></Link>
          </Button>
        </div>
      </form>

      <section aria-labelledby="assessment-centre-title" className="surface-card space-y-2 p-6">
        <h2 id="assessment-centre-title" className="text-xl font-semibold">Personal Understanding & Assessment Centre</h2>
        <p className="text-sm text-muted-foreground">
          Planned future module: reflective personality, learning, cognitive, emotional, life-skills and career discovery
          exercises (reflective tools, not medical diagnoses). Not built yet in this free local preview.
        </p>
      </section>
    </div>
  );
}