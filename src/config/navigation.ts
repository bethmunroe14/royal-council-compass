import {
  Bell,
  Briefcase,
  Crown,
  HelpCircle,
  LayoutGrid,
  ListChecks,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to:
    | "/"
    | "/council"
    | "/organizer"
    | "/bills"
    | "/reminders"
    | "/work"
    | "/apps"
    | "/guardian"
    | "/settings"
    | "/help";
  label: string;
  short: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Command Centre", short: "Home", icon: Crown },
  { to: "/council", label: "Royal AI Council", short: "Council", icon: Sparkles },
  { to: "/organizer", label: "Daily Life Organizer", short: "Organizer", icon: ListChecks },
  { to: "/bills", label: "Bills Centre", short: "Bills", icon: Receipt },
  { to: "/reminders", label: "Reminders & Alerts", short: "Reminders", icon: Bell },
  { to: "/work", label: "Work & Income Finder", short: "Work", icon: Briefcase },
  { to: "/apps", label: "My Apps", short: "Apps", icon: LayoutGrid },
  { to: "/guardian", label: "Device & Network Guardian", short: "Guardian", icon: ShieldCheck },
  { to: "/settings", label: "Accessibility & Settings", short: "Settings", icon: Settings },
  { to: "/help", label: "Help & About", short: "Help", icon: HelpCircle },
];
