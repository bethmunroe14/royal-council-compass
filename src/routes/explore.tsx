import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Compass,
  HeartPulse,
  Lightbulb,
  Palette,
  PhoneCall,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Wallet,
  ListChecks,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/app/PageHeader";
import { Notice } from "@/components/app/Notice";
import type { ModulePath } from "@/config/modules";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Ecosystem Hubs — I’m Ready" },
      { name: "description", content: "Every pillar of the I’m Ready ecosystem in one place — clearly showing what works locally today and what is planned." },
      { property: "og:title", content: "Ecosystem Hubs — I’m Ready" },
      { property: "og:description", content: "Explore working local hubs and planned future areas of I’m Ready." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExplorePage,
});

interface HubItem {
  id: string;
  title: string;
  icon: LucideIcon;
  status: "working" | "planned" | "not-connected";
  statusLabel: string;
  summary: string;
  limitation?: string;
  links: { label: string; to: ModulePath }[];
}

const HUBS: HubItem[] = [
  {
    id: "life",
    title: "Life Management",
    icon: ListChecks,
    status: "working",
    statusLabel: "Working locally",
    summary: "Daily tasks, templates, reminders, and personal goals saved in this browser.",
    links: [
      { label: "Daily Life Organizer", to: "/organizer" },
      { label: "Goals", to: "/goals" },
      { label: "Reminders", to: "/reminders" },
    ],
  },
  {
    id: "money",
    title: "Money Tools",
    icon: Wallet,
    status: "working",
    statusLabel: "Working locally · No bank link",
    summary: "Track bills, monthly totals, currency preferences, and work/income opportunities you save.",
    limitation: "Bank connections, automated payments, and live job boards are not connected.",
    links: [
      { label: "Bills Centre", to: "/bills" },
      { label: "Work & Income Finder", to: "/work" },
    ],
  },
  {
    id: "ai-council",
    title: "Royal AI Council & Character Studio",
    icon: Sparkles,
    status: "working",
    statusLabel: "Working demo · Live AI not connected",
    summary: "All 24 built-in detective personas, custom characters, individual chats, and 4 Council meeting modes.",
    limitation: "Chats use local role-based sample replies until a real free AI model is connected.",
    links: [
      { label: "Royal AI Council", to: "/council" },
      { label: "Character Studio", to: "/studio" },
    ],
  },
  {
    id: "accessibility",
    title: "Accessibility, Safety & Support",
    icon: ShieldCheck,
    status: "working",
    statusLabel: "Working locally",
    summary: "Text size, reduced motion, high contrast, personal AI profile, backups, and device safety checklist.",
    limitation: "Browser cannot run live device or network scans.",
    links: [
      { label: "My Profile", to: "/profile" },
      { label: "Accessibility & Settings", to: "/settings" },
      { label: "Device Guardian", to: "/guardian" },
    ],
  },
  {
    id: "health",
    title: "Health & Habits",
    icon: HeartPulse,
    status: "planned",
    statusLabel: "Planned · Not built yet",
    summary: "Dedicated habit routines, hydration/sleep/medication logs, and gentle wellness check-ins.",
    limitation: "Not a medical device or diagnosis tool. Use Organizer, Goals, or Medication reminders today.",
    links: [
      { label: "Track in Goals", to: "/goals" },
      { label: "Medication reminders", to: "/reminders" },
    ],
  },
  {
    id: "true-school",
    title: "Learning & True School",
    icon: BookOpen,
    status: "planned",
    statusLabel: "Planned · Not built yet",
    summary: "Adaptive tutoring, skill tracks, and the Personal Understanding & Assessment Centre.",
    limitation: "Interactive courses and live AI tutoring are not built or connected yet.",
    links: [
      { label: "Set learning preferences", to: "/profile" },
      { label: "Add a learning idea", to: "/ideas" },
    ],
  },
  {
    id: "entertainment",
    title: "Entertainment & Creativity",
    icon: Palette,
    status: "planned",
    statusLabel: "Planned · Not built yet",
    summary: "Creative studios, music/story spaces, games, and the future Virtual World experience.",
    limitation: "Virtual World and media tools are planned; Character Studio is available today.",
    links: [
      { label: "Character Studio", to: "/studio" },
      { label: "Add a creative idea", to: "/ideas" },
    ],
  },
  {
    id: "shopping",
    title: "Shopping & Research",
    icon: ShoppingBag,
    status: "not-connected",
    statusLabel: "Not connected · Planned",
    summary: "Price comparisons, deal hunting, wish lists, and deep research workspaces.",
    limitation: "Live web search, store deals, and checkout integrations are not connected in this free version.",
    links: [
      { label: "Ask Dino or Pirate Parrot (demo)", to: "/council" },
      { label: "Record in Feature Ideas", to: "/ideas" },
    ],
  },
  {
    id: "experts",
    title: "Experts On Demand",
    icon: PhoneCall,
    status: "not-connected",
    statusLabel: "Not connected · Planned",
    summary: "Future directory to connect with verified human specialists and trusted services.",
    limitation: "No live calls, bookings, messaging, or payments are connected or active.",
    links: [
      { label: "Record requirements in Ideas", to: "/ideas" },
    ],
  },
];

const BADGE_VARIANT = {
  working: "success",
  planned: "info",
  "not-connected": "warning",
} as const;

function ExplorePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        icon={Compass}
        eyebrow="Ecosystem Hubs"
        title="The wider I’m Ready ecosystem"
        description="One master app bringing every approved area together — clearly separating what works on your device today from what is planned next."
        actions={
          <Button variant="outline" asChild>
            <Link to="/ideas"><Lightbulb /> Feature Ideas</Link>
          </Button>
        }
      />

      <Notice variant="info" title="Honest status for every hub">
        Working local hubs save directly in this browser at $0 cost. Planned and Not connected hubs never fake live AI,
        bank links, calls, payments, or external searches.
      </Notice>

      <ul className="grid gap-5 md:grid-cols-2">
        {HUBS.map((hub) => {
          const Icon = hub.icon;
          return (
            <li key={hub.id} className="surface-card flex flex-col gap-3 p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-turquoise">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h2 className="text-lg font-semibold">{hub.title}</h2>
                </div>
                <Badge variant={BADGE_VARIANT[hub.status]}>{hub.statusLabel}</Badge>
              </div>
              <p className="text-sm">{hub.summary}</p>
              {hub.limitation && <p className="text-xs text-muted-foreground">{hub.limitation}</p>}
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                {hub.links.map((l) => (
                  <Button key={`${hub.id}-${l.label}`} variant="outline" size="sm" asChild>
                    <Link to={l.to}>
                      {l.label} <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </Button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}