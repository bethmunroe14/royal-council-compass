import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useAppData } from "@/state/app-data";

/** Shows a short loading state until data has been read from this browser. */
export function DataGate({ children }: { children: ReactNode }) {
  const { ready } = useAppData();
  if (!ready) {
    return (
      <div role="status" className="flex items-center gap-3 rounded-2xl border bg-card p-6 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" aria-hidden />
        Loading your information from this device…
      </div>
    );
  }
  return <>{children}</>;
}
