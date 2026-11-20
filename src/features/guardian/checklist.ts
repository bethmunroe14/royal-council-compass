/**
 * Device & Network Guardian checklist. These are steps the person does themselves —
 * a browser cannot inspect devices, routers or networks, so nothing is scanned.
 * Ids are stored in AppData.guardianChecklist; never rename an existing id.
 */
export type GuardianPriority = "essential" | "recommended";

export interface GuardianItem {
  id: string;
  title: string;
  how: string;
  /** "essential" steps are suggested first by nextGuardianStep. */
  priority: GuardianPriority;
}

export interface GuardianSection {
  id: string;
  title: string;
  intro: string;
  items: GuardianItem[];
}

export const GUARDIAN_SECTIONS: GuardianSection[] = [
  {
    id: "devices",
    title: "Phones, tablets and computers",
    intro: "Simple habits that keep your devices safer.",
    items: [
      { id: "dev-updates", priority: "essential", title: "Turn on automatic updates", how: "Open your device settings › Software update, and switch on automatic updates." },
      { id: "dev-browser", priority: "recommended", title: "Keep your web browser up to date", how: "In your browser menu, look for About or Help › Update. Restart it if asked." },
      { id: "dev-lock", priority: "essential", title: "Use a screen lock", how: "Set a PIN, password, fingerprint or face unlock in your device’s security settings." },
      { id: "dev-backup", priority: "essential", title: "Back up photos and files", how: "Copy important files to an external drive or a backup service you already trust." },
      { id: "dev-find", priority: "recommended", title: "Turn on “Find my device”", how: "On iPhone: Settings › your name › Find My. On Android: Settings › Security › Find My Device." },
      { id: "dev-apps", priority: "recommended", title: "Remove apps you no longer use", how: "Delete old apps, and only install new ones from the official app store." },
    ],
  },
  {
    id: "accounts",
    title: "Passwords and accounts",
    intro: "Protect the accounts that matter most — email and banking first.",
    items: [
      { id: "acc-unique", priority: "essential", title: "Use a different password for each important account", how: "A password manager (many are built into browsers) can remember them for you." },
      { id: "acc-2step", priority: "essential", title: "Turn on 2-step verification", how: "In each account’s security settings, add a code by text or an authenticator app." },
      { id: "acc-codes", priority: "essential", title: "Never share a verification code", how: "Real companies won’t ask you to read out a code they sent. Hang up and call them back." },
      { id: "acc-recovery", priority: "recommended", title: "Check your account recovery details", how: "Make sure the backup email and phone number on your main email account are still yours." },
    ],
  },
  {
    id: "network",
    title: "Home Wi-Fi and router",
    intro: "Done once, these keep your home network calmer and safer.",
    items: [
      { id: "net-admin", priority: "essential", title: "Change the router’s admin password", how: "The login is often on a sticker on the router. Change it from the default." },
      { id: "net-wpa", priority: "essential", title: "Use WPA2 or WPA3 Wi-Fi security", how: "In the router’s settings, choose WPA2 or WPA3 and a long Wi-Fi password." },
      { id: "net-firmware", priority: "recommended", title: "Update the router", how: "Check the router app or settings page for a firmware update, or ask your internet provider." },
      { id: "net-guest", priority: "recommended", title: "Offer a guest network to visitors", how: "Many routers have a Guest Wi-Fi option, which keeps visitors off your main network." },
      { id: "net-devices", priority: "recommended", title: "Review connected devices", how: "Your router app lists devices on your Wi-Fi. Remove any you don’t recognise." },
      { id: "net-public", priority: "recommended", title: "Be careful on public Wi-Fi", how: "Avoid banking on café or hotel Wi-Fi. Use mobile data instead if you can." },
    ],
  },
  {
    id: "scams",
    title: "Scams, calls and messages",
    intro: "Most trouble starts with a message that rushes you. Slow down.",
    items: [
      { id: "sc-links", priority: "essential", title: "Don’t tap links in unexpected texts or emails", how: "Go to the company’s website or app yourself instead, or call the number on your card or bill." },
      { id: "sc-urgent", priority: "essential", title: "Pause when someone says it’s urgent", how: "Pressure to act now, keep it secret, or pay right away are the biggest warning signs." },
      { id: "sc-giftcards", priority: "essential", title: "Never pay with gift cards or crypto when asked", how: "Real governments, banks and companies never ask to be paid this way." },
      { id: "sc-remote", priority: "essential", title: "Don’t let callers control your computer", how: "Hang up on anyone who asks you to install an app so they can “fix” your device." },
      { id: "sc-family", priority: "recommended", title: "Agree on a family code word", how: "If someone calls claiming to be a relative in trouble, ask for the word before doing anything." },
    ],
  },
  {
    id: "trouble",
    title: "When something isn’t working",
    intro: "Try these in order before calling for help.",
    items: [
      { id: "tr-restart", priority: "recommended", title: "Restart the device", how: "Turn it fully off, wait 30 seconds, then turn it back on." },
      { id: "tr-router", priority: "recommended", title: "Restart the router and modem", how: "Unplug both, wait one minute, plug the modem in first, then the router." },
      { id: "tr-other", priority: "recommended", title: "Check another device", how: "If other devices are also offline, the problem is probably the internet connection." },
      { id: "tr-provider", priority: "recommended", title: "Check your provider’s outage page", how: "Use mobile data to visit your internet provider’s status page or call them." },
    ],
  },
];

export const GUARDIAN_ITEM_IDS = GUARDIAN_SECTIONS.flatMap((s) => s.items.map((i) => i.id));

/** Counts completed checklist steps, ignoring stored ids that no longer exist. */
export function guardianProgress(checked: Record<string, boolean>): { done: number; total: number } {
  const done = GUARDIAN_ITEM_IDS.filter((id) => checked[id] === true).length;
  return { done, total: GUARDIAN_ITEM_IDS.length };
}

/** Completed / total steps for one section. */
export function sectionProgress(section: GuardianSection, checked: Record<string, boolean>): { done: number; total: number } {
  return { done: section.items.filter((i) => checked[i.id] === true).length, total: section.items.length };
}

/** Essential steps done / total — the "most important" score. */
export function essentialProgress(checked: Record<string, boolean>): { done: number; total: number } {
  const essentials = GUARDIAN_SECTIONS.flatMap((s) => s.items).filter((i) => i.priority === "essential");
  return { done: essentials.filter((i) => checked[i.id] === true).length, total: essentials.length };
}

/**
 * The suggested next step: the first unfinished essential step in list order,
 * otherwise the first unfinished step. Null when everything is done.
 */
export function nextGuardianStep(
  checked: Record<string, boolean>,
): { section: GuardianSection; item: GuardianItem } | null {
  const all = GUARDIAN_SECTIONS.flatMap((section) => section.items.map((item) => ({ section, item })));
  const open = all.filter(({ item }) => checked[item.id] !== true);
  return open.find(({ item }) => item.priority === "essential") ?? open[0] ?? null;
}
