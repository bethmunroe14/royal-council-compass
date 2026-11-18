import { createFileRoute } from "@tanstack/react-router";
import { LayoutGrid } from "lucide-react";
import { SectionInProgress } from "@/components/app/SectionInProgress";

export const Route = createFileRoute("/apps")({
  head: () => ({
    meta: [
      { title: "My Apps — I’m Ready" },
      { name: "description", content: "App cards for services you use. None are connected in this free version." },
      { property: "og:title", content: "My Apps — I’m Ready" },
      { property: "og:description", content: "App cards for services you use. None are connected in this free version." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <SectionInProgress icon={LayoutGrid} eyebrow="My Apps" title="Your apps" description="App cards for services you use. None are connected in this free version." />,
});
