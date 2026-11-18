import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { SectionInProgress } from "@/components/app/SectionInProgress";

export const Route = createFileRoute("/guardian")({
  head: () => ({
    meta: [
      { title: "Device & Network Guardian — I’m Ready" },
      { name: "description", content: "A safe checklist for your devices and home network. Nothing is scanned." },
      { property: "og:title", content: "Device & Network Guardian — I’m Ready" },
      { property: "og:description", content: "A safe checklist for your devices and home network. Nothing is scanned." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <SectionInProgress icon={ShieldCheck} eyebrow="Device & Network Guardian" title="Stay safe" description="A safe checklist for your devices and home network. Nothing is scanned." />,
});
