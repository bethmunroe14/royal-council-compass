import {
  Bell,
  Briefcase,
  Crown,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  ListChecks,
  Receipt,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

/**
 * FEATURE / MODULE REGISTRY
 * Every section of I’m Ready is listed here once. Navigation (desktop + mobile),
 * the dashboard "Everything" grid, shortcuts and the Customize › Menu screen all
 * read from this list. To add a future section: create its route file in
 * src/routes, add its path to ModulePath, and add one entry below.
 */
export type ModulePath =
  | "/"
  | "/council"
  | "/organizer"
  | "/bills"
  | "/reminders"
  | "/work"
  | "/apps"
  | "/guardian"
  | "/customize"
  | "/ideas"
  | "/settings"
  | "/help";

export type ModuleGroup = "home" | "everyday" | "connect" | "yours";

export const MODULE_GROUPS: { id: ModuleGroup; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "everyday", label: "Everyday" },
  { id: "connect", label: "Connections & safety" },
  { id: "yours", label: "Make it yours" },
];

export interface AppModule {
  id: string;
  to: ModulePath;
  label: string;
  short: string;
  blurb: string;
  icon: LucideIcon;
  group: ModuleGroup;
  /** Core modules can't be hidden from the menu, so the owner can always get back. */
  core?: boolean;
}

export const MODULES: AppModule[] = [
  { id: "home", to: "/", label: "Command Centre", short: "Home", blurb: "Your day at a glance", icon: Crown, group: "home", core: true },
  { id: "council", to: "/council", label: "Royal AI Council", short: "Council", blurb: "Detective personas, demo chat", icon: Sparkles, group: "everyday" },
  { id: "organizer", to: "/organizer", label: "Daily Life Organizer", short: "Organizer", blurb: "Tasks, priorities and due dates", icon: ListChecks, group: "everyday" },
  { id: "bills", to: "/bills", label: "Bills Centre", short: "Bills", blurb: "Track bills in CAD or your currency", icon: Receipt, group: "everyday" },
  { id: "reminders", to: "/reminders", label: "Reminders & Alerts", short: "Reminders", blurb: "Due-soon and overdue at a glance", icon: Bell, group: "everyday" },
  { id: "work", to: "/work", label: "Work & Income Finder", short: "Work", blurb: "Save opportunities you find", icon: Briefcase, group: "everyday" },
  { id: "apps", to: "/apps", label: "My Apps", short: "Apps", blurb: "App cards — none connected", icon: LayoutGrid, group: "connect" },
  { id: "guardian", to: "/guardian", label: "Device & Network Guardian", short: "Guardian", blurb: "Safe device & network checklist", icon: ShieldCheck, group: "connect" },
  { id: "customize", to: "/customize", label: "Customize I’m Ready", short: "Customize", blurb: "Add members, apps, categories and more", icon: SlidersHorizontal, group: "yours", core: true },
  { id: "ideas", to: "/ideas", label: "Feature Ideas", short: "Ideas", blurb: "Your personal wish list for later", icon: Lightbulb, group: "yours" },
  { id: "settings", to: "/settings", label: "Accessibility & Settings", short: "Settings", blurb: "Text size, motion, contrast, data", icon: Settings, group: "yours", core: true },
  { id: "help", to: "/help", label: "Help & About", short: "Help", blurb: "How your data is stored, backups", icon: HelpCircle, group: "yours", core: true },
];

export function getModule(id: string): AppModule | undefined {
  return MODULES.find((m) => m.id === id);
}

/** Modules shown in the menu, grouped, honouring the owner's hidden list (core modules always show). */
export function visibleModuleGroups(hidden: string[]) {
  const h = new Set(hidden);
  return MODULE_GROUPS.map((g) => ({
    ...g,
    items: MODULES.filter((m) => m.group === g.id && (m.core || !h.has(m.id))),
  })).filter((g) => g.items.length > 0);
}
