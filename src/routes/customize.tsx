import { createFileRoute } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { SectionInProgress } from "@/components/app/SectionInProgress";

export const Route = createFileRoute("/customize")({
  head: () => ({
    meta: [
      { title: "Customize I’m Ready — I’m Ready" },
      { name: "description", content: "Add Council members, task categories, templates and reminder types." },
      { property: "og:title", content: "Customize I’m Ready — I’m Ready" },
      { property: "og:description", content: "Add Council members, task categories, templates and reminder types." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <SectionInProgress icon={SlidersHorizontal} eyebrow="Customize I’m Ready" title="Make it yours" description="Add Council members, task categories, templates and reminder types." />,
});
