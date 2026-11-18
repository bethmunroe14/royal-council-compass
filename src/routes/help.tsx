import { createFileRoute } from "@tanstack/react-router";
import { HelpCircle } from "lucide-react";
import { PageHeader } from "@/components/app/PageHeader";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & About — I’m Ready" },
      { name: "description", content: "How I’m Ready stores your information, what’s connected and how to back up." },
      { property: "og:title", content: "Help & About — I’m Ready" },
      { property: "og:description", content: "How your data is stored and what this free version can and can’t do." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HelpPage,
});

const ITEMS = [
  ["Where is my information kept?", "Only in this browser on this device. There are no accounts and no cloud. Another browser or device won’t see it."],
  ["How do I keep it safe?", "Use Settings › Export backup to download a file. Import it later to restore. Clearing browser data deletes what’s saved here."],
  ["Is the Royal AI Council a real AI?", "Not yet. Council chats use sample, role-based replies made on this device. No live AI is connected."],
  ["What isn’t connected?", "Banks, email, calendars, text messages, job boards and device scanning are not available in this free version."],
  ["In an emergency", "I’m Ready is not an emergency service. Call 911 or your local emergency number."],
] as const;

function HelpPage() {
  return (
    <div>
      <PageHeader icon={HelpCircle} eyebrow="Help & About" title="How I’m Ready works" description="A calm, private helper — free preview version." />
      <ul className="space-y-4">
        {ITEMS.map(([q, a]) => (
          <li key={q} className="surface-card p-5">
            <h2 className="text-lg font-semibold">{q}</h2>
            <p className="mt-1 text-muted-foreground">{a}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
