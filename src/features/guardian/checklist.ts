/**
 * Device & Network Guardian checklist. These are steps the person does themselves —
 * a browser cannot inspect devices, routers or networks, so nothing is scanned.
 * Ids are stored in AppData.guardianChecklist; never rename an existing id.
 */
export interface GuardianItem {
  id: string;
  title: string;
  how: string;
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
      { id: "dev-updates", title: "Turn on automatic updates", how: "Open your device settings › Software update, and switch on automatic updates." },
      { id: "dev-browser", title: "Keep your web browser up to date", how: "In your browser menu, look for About or Help › Update. Restart it if asked." },
      { id: "dev-lock", title: "Use a screen lock", how: "Set a PIN, password, fingerprint or face unlock in your device’s security settings." },
      { id: "dev-backup", title: "Back up photos and files", how: "Copy important files to an external drive or a backup service you already trust." },
    ],
  },
  {
    id: "accounts",
    title: "Passwords and accounts",
    intro: "Protect the accounts that matter most — email and banking first.",
    items: [
      { id: "acc-unique", title: "Use a different password for each important account", how: "A password manager (many are built into browsers) can remember them for you." },
      { id: "acc-2step", title: "Turn on 2-step verification", how: "In each account’s security settings, add a code by text or an authenticator app." },
      { id: "acc-codes", title: "Never share a verification code", how: "Real companies won’t ask you to read out a code they sent. Hang up and call them back." },
    ],
  },
  {
    id: "network",
    title: "Home Wi-Fi and router",
    intro: "Done once, these keep your home network calmer and safer.",
    items: [
      { id: "net-admin", title: "Change the router’s admin password", how: "The login is often on a sticker on the router. Change it from the default." },
      { id: "net-wpa", title: "Use WPA2 or WPA3 Wi-Fi security", how: "In the router’s settings, choose WPA2 or WPA3 and a long Wi-Fi password." },
      { id: "net-firmware", title: "Update the router", how: "Check the router app or settings page for a firmware update, or ask your internet provider." },
      { id: "net-guest", title: "Offer a guest network to visitors", how: "Many routers have a Guest Wi-Fi option, which keeps visitors off your main network." },
      { id: "net-devices", title: "Review connected devices", how: "Your router app lists devices on your Wi-Fi. Remove any you don’t recognise." },
    ],
  },
  {
    id: "trouble",
    title: "When something isn’t working",
    intro: "Try these in order before calling for help.",
    items: [
      { id: "tr-restart", title: "Restart the device", how: "Turn it fully off, wait 30 seconds, then turn it back on." },
      { id: "tr-router", title: "Restart the router and modem", how: "Unplug both, wait one minute, plug the modem in first, then the router." },
      { id: "tr-other", title: "Check another device", how: "If other devices are also offline, the problem is probably the internet connection." },
      { id: "tr-provider", title: "Check your provider’s outage page", how: "Use mobile data to visit your internet provider’s status page or call them." },
    ],
  },
];

export const GUARDIAN_ITEM_IDS = GUARDIAN_SECTIONS.flatMap((s) => s.items.map((i) => i.id));

/** Counts completed checklist steps, ignoring stored ids that no longer exist. */
export function guardianProgress(checked: Record<string, boolean>): { done: number; total: number } {
  const done = GUARDIAN_ITEM_IDS.filter((id) => checked[id] === true).length;
  return { done, total: GUARDIAN_ITEM_IDS.length };
}
