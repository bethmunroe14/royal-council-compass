import { createFileRoute } from "@tanstack/react-router";
import { Lightbulb } from "lucide-react";
import { SectionInProgress } from "@/components/app/SectionInProgress";

export const Route = createFileRoute("/ideas")({
  head: () => ({
    meta: [
      { title: "Feature Ideas — I’m Ready" },
      { name: "description", content: "Your personal wish list of features for later." },
      { property: "og:title", content: "Feature Ideas — I’m Ready" },
      { property: "og:description", content: "Your personal wish list of features for later." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <SectionInProgress icon={Lightbulb} eyebrow="Feature Ideas" title="Your ideas" description="Your personal wish list of features for later." />,
});
