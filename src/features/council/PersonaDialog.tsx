import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { PersonaAvatar } from "@/components/app/PersonaAvatar";
import { PERSONA_TONES, type CustomPersona, type PersonaTone } from "@/core/schema";
import { createId } from "@/core/ids";
import { imageFileToDataUrl } from "@/core/images";
import { CUSTOM_PERSONA_PREFIX } from "./roster";

const TONE_LABELS: Record<PersonaTone, string> = {
  turquoise: "Turquoise",
  purple: "Purple",
  pink: "Pink",
  green: "Green",
  yellow: "Yellow",
  gold: "Gold",
  silver: "Silver",
};

export function parseSkills(text: string): string[] {
  return Array.from(new Set(text.split(/[,\n]/).map((s) => s.trim()).filter(Boolean)));
}

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  member: CustomPersona | null;
  /** Names already on the roster (for duplicate checks). */
  takenNames: string[];
  onSave: (m: CustomPersona) => void;
}

export function PersonaDialog({ open, onOpenChange, member, takenNames, onSave }: Props) {
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const [image, setImage] = useState<string | null>(null);
  const [tone, setTone] = useState<PersonaTone>("turquoise");
  const [tagline, setTagline] = useState("");
  const [personality, setPersonality] = useState("");
  const [skills, setSkills] = useState("");
  const [description, setDescription] = useState("");
  const [greeting, setGreeting] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setName(member?.name ?? "");
    setSpecialty(member?.specialty ?? "");
    setEmoji(member?.emoji ?? "✨");
    setImage(member?.imageDataUrl ?? null);
    setTone(member?.tone ?? "turquoise");
    setTagline(member?.tagline ?? "");
    setPersonality(member?.personality ?? "");
    setSkills(member?.skills.join(", ") ?? "");
    setDescription(member?.description ?? "");
    setGreeting(member?.greeting ?? "");
    setErrors({});
  }, [open, member]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      setImage(await imageFileToDataUrl(file));
      setErrors((e) => {
        const { image: _drop, ...rest } = e;
        return rest;
      });
    } catch (err) {
      setErrors((e) => ({ ...e, image: err instanceof Error ? err.message : "That picture couldn’t be used." }));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const n = name.trim();
    const skillList = parseSkills(skills);
    if (!n) errs["name"] = "Give the new member a name.";
    else if (n.length > 60) errs["name"] = "Keep the name under 60 characters.";
    else if (takenNames.some((t) => t.toLowerCase() === n.toLowerCase() && t.toLowerCase() !== member?.name.toLowerCase()))
      errs["name"] = "A Council member already has that name.";
    if (!specialty.trim()) errs["specialty"] = "Add a specialty, like “Meal planning”.";
    else if (specialty.trim().length > 80) errs["specialty"] = "Keep the specialty under 80 characters.";
    if (!emoji.trim()) errs["emoji"] = "Add an emoji or symbol (used when there’s no picture).";
    else if (emoji.trim().length > 16) errs["emoji"] = "Use just one or two emoji.";
    if (skillList.length > 12) errs["skills"] = "Up to 12 skills, please.";
    else if (skillList.some((s) => s.length > 60)) errs["skills"] = "Keep each skill under 60 characters.";
    if (tagline.length > 140) errs["tagline"] = "Keep the tagline under 140 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({
      id: member?.id ?? `${CUSTOM_PERSONA_PREFIX}${createId()}`,
      name: n,
      specialty: specialty.trim(),
      emoji: emoji.trim(),
      imageDataUrl: image,
      tone,
      tagline: tagline.trim(),
      personality: personality.trim(),
      description: description.trim(),
      skills: skillList,
      greeting: greeting.trim(),
      createdAt: member?.createdAt ?? new Date().toISOString(),
    });
    onOpenChange(false);
  };

  const preview = { id: "preview", name: name || "New member", emoji: emoji || "✨", tone, imageDataUrl: image } as const;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{member ? `Edit ${member.name}` : "Add a Council member"}</DialogTitle>
          <DialogDescription>
            A persona profile for the demo chat — not a separate AI. Saved in this browser only.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="flex items-center gap-4 rounded-2xl bg-muted/60 p-4">
            <PersonaAvatar persona={preview as never} size="lg" />
            <div className="space-y-2">
              <p className="text-sm font-bold">Picture (optional)</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
                  <ImagePlus /> {image ? "Change picture" : "Upload picture"}
                </Button>
                {image && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setImage(null)}>
                    <X /> Remove picture
                  </Button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="sr-only"
                aria-label="Choose a picture for this Council member"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
              <p className="text-xs text-muted-foreground">Resized and kept on this device. Use only pictures you own.</p>
              {errors["image"] && <p className="text-sm font-bold text-destructive">{errors["image"]}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <Field label="Name" required error={errors["name"]}>
              {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} maxLength={60} autoFocus placeholder="e.g. Owl Detective" />}
            </Field>
            <Field label="Emoji" required error={errors["emoji"]}>
              {(p) => <Input {...p} value={emoji} onChange={(e) => setEmoji(e.target.value)} className={inputClass} maxLength={16} />}
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Specialty" required error={errors["specialty"]}>
              {(p) => <Input {...p} value={specialty} onChange={(e) => setSpecialty(e.target.value)} className={inputClass} maxLength={80} placeholder="e.g. Meal planning" />}
            </Field>
            <Field label="Colour">
              {(p) => (
                <NativeSelect {...p} value={tone} onChange={(e) => setTone(e.target.value as PersonaTone)}>
                  {PERSONA_TONES.map((t) => (
                    <option key={t} value={t}>
                      {TONE_LABELS[t]}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
          </div>
          <Field label="Tagline" hint="A short motto. Optional." error={errors["tagline"]}>
            {(p) => <Input {...p} value={tagline} onChange={(e) => setTagline(e.target.value)} className={inputClass} maxLength={140} />}
          </Field>
          <Field label="Personality" hint="How they talk and behave. Optional.">
            {(p) => <Textarea {...p} value={personality} onChange={(e) => setPersonality(e.target.value)} rows={2} maxLength={600} className="rounded-xl bg-card text-base" />}
          </Field>
          <Field label="Skills" hint="Separate with commas, up to 12." error={errors["skills"]}>
            {(p) => <Input {...p} value={skills} onChange={(e) => setSkills(e.target.value)} className={inputClass} placeholder="e.g. Weekly menus, Grocery lists" />}
          </Field>
          <Field label="Description" hint="Anything else about this member. Optional.">
            {(p) => <Textarea {...p} value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={2000} className="rounded-xl bg-card text-base" />}
          </Field>
          <Field label="Greeting" hint="First message in their chat. Optional.">
            {(p) => <Input {...p} value={greeting} onChange={(e) => setGreeting(e.target.value)} className={inputClass} maxLength={300} />}
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {member ? "Save changes" : "Add to the Council"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
