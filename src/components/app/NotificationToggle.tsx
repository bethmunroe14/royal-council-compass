import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAppData } from "@/state/app-data";

type Perm = NotificationPermission | "unsupported";

/** Turns on in-browser pop-up alerts for reminders. Works only while the site is open in a tab. */
export function NotificationToggle() {
  const { data, update } = useAppData();
  const [perm, setPerm] = useState<Perm>("default");
  useEffect(() => {
    setPerm(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  }, []);

  const enabled = data.settings.notificationsEnabled && perm === "granted";
  const set = (v: boolean) => update((d) => ({ ...d, settings: { ...d.settings, notificationsEnabled: v } }));

  const onChange = async (v: boolean) => {
    if (!v) return set(false);
    if (perm === "unsupported") return;
    const result = perm === "granted" ? "granted" : await Notification.requestPermission();
    setPerm(result);
    if (result === "granted") {
      set(true);
      toast.success("Browser alerts are on", { description: "You’ll see them while I’m Ready is open." });
    } else {
      set(false);
      toast.error("Alerts are blocked by this browser", { description: "You can allow them in your browser’s site settings." });
    }
  };

  const reason =
    perm === "unsupported"
      ? "This browser doesn’t support pop-up alerts. Reminders still show inside I’m Ready."
      : perm === "denied"
        ? "Alerts are blocked in this browser’s site settings. Allow them there, then try again."
        : "Shows a pop-up when a reminder comes due — only while I’m Ready is open in a tab.";

  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border bg-card p-4">
      <div>
        <Label htmlFor="notif-switch" className="text-base font-bold">
          Browser pop-up alerts
        </Label>
        <p id="notif-hint" className="mt-1 text-sm text-muted-foreground">
          {reason}
        </p>
      </div>
      <Switch
        id="notif-switch"
        checked={enabled}
        disabled={perm === "unsupported" || perm === "denied"}
        onCheckedChange={onChange}
        aria-describedby="notif-hint"
      />
    </div>
  );
}
