import { createFileRoute } from "@tanstack/react-router";
import { Briefcase } from "lucide-react";
import { SectionInProgress } from "@/components/app/SectionInProgress";

export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title: "Work & Income Finder — I’m Ready" },
      { name: "description", content: "Save job and income opportunities you find. No job boards are connected." },
      { property: "og:title", content: "Work & Income Finder — I’m Ready" },
      { property: "og:description", content: "Save job and income opportunities you find. No job boards are connected." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <SectionInProgress icon={Briefcase} eyebrow="Work & Income Finder" title="Your opportunities" description="Save job and income opportunities you find. No job boards are connected." />,
});
