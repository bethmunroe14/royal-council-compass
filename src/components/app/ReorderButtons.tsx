import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReorderButtons({
  label,
  canUp,
  canDown,
  onMove,
}: {
  label: string;
  canUp: boolean;
  canDown: boolean;
  onMove: (dir: -1 | 1) => void;
}) {
  return (
    <div className="flex gap-1">
      <Button type="button" variant="outline" size="icon" disabled={!canUp} onClick={() => onMove(-1)} aria-label={`Move ${label} up`}>
        <ArrowUp />
      </Button>
      <Button type="button" variant="outline" size="icon" disabled={!canDown} onClick={() => onMove(1)} aria-label={`Move ${label} down`}>
        <ArrowDown />
      </Button>
    </div>
  );
}
