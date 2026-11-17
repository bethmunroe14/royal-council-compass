import { cn } from "@/lib/utils";
import type { Persona, Tone } from "@/features/council/personas";

export const TONE_CLASSES: Record<Tone, { tile: string; text: string; ring: string }> = {
  turquoise: { tile: "bg-tone-turquoise-soft", text: "text-tone-turquoise", ring: "ring-tone-turquoise/30" },
  purple: { tile: "bg-tone-purple-soft", text: "text-tone-purple", ring: "ring-tone-purple/30" },
  pink: { tile: "bg-tone-pink-soft", text: "text-tone-pink", ring: "ring-tone-pink/30" },
  green: { tile: "bg-tone-green-soft", text: "text-tone-green", ring: "ring-tone-green/30" },
  yellow: { tile: "bg-tone-yellow-soft", text: "text-tone-yellow", ring: "ring-tone-yellow/30" },
  gold: { tile: "bg-tone-gold-soft", text: "text-tone-gold", ring: "ring-tone-gold/30" },
  silver: { tile: "bg-tone-silver-soft", text: "text-tone-silver", ring: "ring-tone-silver/30" },
};

export function PersonaAvatar({
  persona,
  size = "md",
}: {
  persona: Persona & { imageDataUrl?: string | null | undefined };
  size?: "sm" | "md" | "lg";
}) {
  const t = TONE_CLASSES[persona.tone];
  const sizeCls = cn(size === "sm" && "size-9", size === "md" && "size-14", size === "lg" && "size-20");
  if (persona.imageDataUrl) {
    return (
      <img
        src={persona.imageDataUrl}
        alt=""
        aria-hidden
        className={cn("shrink-0 rounded-2xl object-cover ring-2", t.ring, sizeCls)}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-2xl ring-2",
        t.tile,
        t.ring,
        size === "sm" && "size-9 text-lg",
        size === "md" && "size-14 text-3xl",
        size === "lg" && "size-20 text-5xl",
      )}
    >
      {persona.emoji}
    </span>
  );
}
