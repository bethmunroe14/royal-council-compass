import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { PageHeader } from "./PageHeader";
import { Notice } from "./Notice";

/** Honest placeholder for a section whose tools are not built yet. */
export function SectionInProgress({ icon, eyebrow, title, description, children }: { icon: LucideIcon; eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return (
    <div>
      <PageHeader icon={icon} eyebrow={eyebrow} title={title} description={description} />
      <Notice variant="not-connected" title="This section is still being built" className="mb-6">
        Its tools aren’t ready yet, so there’s nothing to fill in here for now. Nothing is connected and nothing is
        saved from this page.
      </Notice>
      {children}
    </div>
  );
}
