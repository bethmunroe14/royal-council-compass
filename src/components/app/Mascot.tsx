import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { MASCOT_ALT, MASCOT_IMAGE } from "@/config/brand";

interface MascotProps {
  size?: "sm" | "md" | "lg" | "xl";
  /** Show the "artwork slot" caption under the placeholder. */
  showSlotLabel?: boolean;
  className?: string;
  decorative?: boolean;
}

const SIZES = {
  sm: "size-10",
  md: "size-16",
  lg: "size-40 sm:size-48",
  xl: "size-52 sm:size-64",
};

/**
 * Mascot slot. Renders the owner's original artwork when MASCOT_IMAGE is set in
 * src/config/brand.ts; otherwise a neutral brand emblem (not an invented character).
 */
export function Mascot({ size = "md", showSlotLabel = false, className, decorative = false }: MascotProps) {
  if (MASCOT_IMAGE) {
    return (
      <img
        src={MASCOT_IMAGE}
        alt={decorative ? "" : MASCOT_ALT}
        className={cn(SIZES[size], "object-contain", className)}
      />
    );
  }
  const big = size === "lg" || size === "xl";
  return (
    <figure className={cn("relative flex flex-col items-center gap-3", className)}>
      <div
        className={cn(
          SIZES[size],
          "mascot-orb relative grid place-items-center rounded-full shadow-glow",
          big && "animate-float ring-4 ring-navy-foreground/20 ring-offset-4 ring-offset-transparent",
        )}
        role={decorative ? undefined : "img"}
        aria-hidden={decorative || undefined}
        aria-label={decorative ? undefined : "Mascot artwork slot (placeholder emblem)"}
      >
        <div className="absolute inset-[12%] rounded-full bg-navy/85 backdrop-blur-sm" />
        <Sparkles
          className={cn("relative text-turquoise", big ? "size-14 sm:size-16" : size === "md" ? "size-7" : "size-5")}
          aria-hidden
        />
        {big && (
          <>
            <span className="absolute -right-1 top-6 size-3 animate-twinkle rounded-full bg-gold" aria-hidden />
            <span className="absolute -left-2 bottom-10 size-2 animate-twinkle rounded-full bg-tone-pink-soft [animation-delay:1s]" aria-hidden />
            <span className="absolute right-8 -bottom-1 size-2 animate-twinkle rounded-full bg-silver [animation-delay:2s]" aria-hidden />
          </>
        )}
      </div>
      {showSlotLabel && (
        <figcaption className="rounded-full border border-navy-foreground/20 bg-navy-foreground/10 px-3 py-1 text-xs text-navy-muted">
          Mascot artwork slot · original art coming soon
        </figcaption>
      )}
    </figure>
  );
}
