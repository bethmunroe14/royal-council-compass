import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, CheckCircle2, Pencil, Plus, Receipt, RotateCcw, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/app/PageHeader";
import { EmptyState } from "@/components/app/EmptyState";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { DataGate } from "@/components/app/DataGate";
import { StatCard } from "@/components/app/StatCard";
import { Notice } from "@/components/app/Notice";
import { Field, NativeSelect, inputClass } from "@/components/app/fields";
import { useAppData, useNow } from "@/state/app-data";
import { BILL_FREQUENCIES, type Bill, type BillFrequency } from "@/core/schema";
import { FREQUENCY_LABELS, billStatus, billTotals, nextDueDate, sortBills, type BillStatus } from "@/core/bills";
import { centsToInput, formatMoney, parseAmountToCents } from "@/core/money";
import { daysUntil, formatDate, relativeDays } from "@/core/dates";
import { removeById, upsertById } from "@/core/collections";
import { createId } from "@/core/ids";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bills")({
  head: () => ({
    meta: [
      { title: "Bills Centre — I’m Ready" },
      { name: "description", content: "Track bills, due dates and recurring payments in CAD or your currency. Saved in your browser only." },
      { property: "og:title", content: "Bills Centre — I’m Ready" },
      { property: "og:description", content: "See what’s due, what’s overdue and your monthly estimate at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BillsPage,
});

const STATUS_BADGE: Record<BillStatus, { label: string; variant: "success" | "danger" | "warning" | "outline" }> = {
  paid: { label: "Paid", variant: "success" },
  overdue: { label: "Overdue", variant: "danger" },
  "due-soon": { label: "Due soon", variant: "warning" },
  upcoming: { label: "Upcoming", variant: "outline" },
};

type View = "unpaid" | "paid" | "all";

function BillsPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Bill | null>(null);
  const { update } = useAppData();
  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };
  return (
    <div>
      <PageHeader
        icon={Receipt}
        eyebrow="Bills Centre"
        title="Your bills"
        description="Keep track of what’s due. Nothing here pays a bill or connects to a bank."
        actions={
          <Button size="lg" onClick={openNew}>
            <Plus /> New bill
          </Button>
        }
      />
      <Notice variant="not-connected" title="Bank connections — not available in this free version" className="mb-6">
        I’m Ready doesn’t link to banks or pay bills. Add bills yourself and mark them paid once you’ve paid them.
      </Notice>
      <DataGate>
        <BillList
          onNew={openNew}
          onEdit={(b) => {
            setEditing(b);
            setOpen(true);
          }}
        />
      </DataGate>
      <BillDialog
        open={open}
        onOpenChange={setOpen}
        bill={editing}
        onSave={(b) => {
          update((d) => ({ ...d, bills: upsertById(d.bills, b) }));
          toast.success(editing ? "Bill updated" : "Bill added");
        }}
      />
    </div>
  );
}

function BillList({ onNew, onEdit }: { onNew: () => void; onEdit: (b: Bill) => void }) {
  const { data, update } = useAppData();
  const now = useNow();
  const currency = data.settings.currency;
  const [view, setView] = useState<View>("unpaid");
  const totals = billTotals(data.bills, now);
  const visible = useMemo(
    () => sortBills(data.bills).filter((b) => (view === "all" ? true : view === "paid" ? b.paid : !b.paid)),
    [data.bills, view],
  );

  const markPaid = (b: Bill) => {
    const next = nextDueDate(b.dueDate, b.frequency);
    update((d) => {
      let bills = upsertById(d.bills, { ...b, paid: true });
      if (next) {
        bills = [...bills, { ...b, id: createId(), dueDate: next, paid: false, createdAt: new Date().toISOString() }];
      }
      return { ...d, bills };
    });
    toast.success(`${b.name} marked paid`, next ? { description: `The next one is added for ${formatDate(next)}.` } : undefined);
  };

  if (data.bills.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title="No bills yet"
        description="Add rent, phone, insurance or anything you pay — one-time or repeating."
        action={
          <Button onClick={onNew}>
            <Plus /> Add your first bill
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <section aria-label="Bill summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Unpaid total" value={formatMoney(totals.unpaidCents, currency)} hint={`${totals.unpaidCount} unpaid`} />
        <StatCard icon={Receipt} label="Overdue" value={formatMoney(totals.overdueCents, currency)} hint={`${totals.overdueCount} overdue`} tone={totals.overdueCount ? "danger" : "default"} />
        <StatCard icon={CalendarClock} label="Due in next 30 days" value={formatMoney(totals.upcomingCents, currency)} hint={`${totals.upcomingCount} bills`} tone={totals.upcomingCount ? "warning" : "default"} />
        <StatCard icon={CheckCircle2} label="Monthly estimate" value={formatMoney(totals.monthlyEstimateCents, currency)} hint="Repeating bills, averaged" />
      </section>

      <div role="group" aria-label="Show bills" className="flex flex-wrap gap-2">
        {(["unpaid", "paid", "all"] as View[]).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={cn(
              "min-h-11 rounded-full border px-4 font-bold capitalize transition-colors",
              view === v ? "border-navy bg-navy text-navy-foreground" : "bg-card hover:bg-muted",
            )}
          >
            {v}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">No bills in this view.</p>
      ) : (
        <ul className="space-y-3">
          {visible.map((b) => {
            const s = billStatus(b, now);
            const badge = STATUS_BADGE[s];
            return (
              <li key={b.id} className={cn("surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center", b.paid && "opacity-75")}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <p className="text-base font-bold">{b.name}</p>
                    <p className="font-display text-lg font-semibold tabular-nums">{formatMoney(b.amountCents, currency)}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <Badge variant="outline">
                      Due {formatDate(b.dueDate)} ({relativeDays(daysUntil(b.dueDate, now))})
                    </Badge>
                    <Badge variant="info">{FREQUENCY_LABELS[b.frequency]}</Badge>
                  </div>
                  {b.notes && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{b.notes}</p>}
                </div>
                <div className="flex flex-wrap gap-2 sm:shrink-0">
                  {b.paid ? (
                    <Button variant="outline" size="sm" onClick={() => update((d) => ({ ...d, bills: upsertById(d.bills, { ...b, paid: false }) }))}>
                      <RotateCcw /> Mark unpaid
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => markPaid(b)}>
                      <CheckCircle2 /> Mark paid
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => onEdit(b)} aria-label={`Edit ${b.name}`}>
                    <Pencil /> Edit
                  </Button>
                  <ConfirmDialog
                    trigger={
                      <Button variant="ghost" size="sm" aria-label={`Delete ${b.name}`}>
                        <Trash2 /> Delete
                      </Button>
                    }
                    title="Delete this bill?"
                    description={`“${b.name}” will be removed from this device.`}
                    onConfirm={() => {
                      update((d) => ({ ...d, bills: removeById(d.bills, b.id) }));
                      toast.success("Bill deleted");
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function BillDialog({ open, onOpenChange, bill, onSave }: { open: boolean; onOpenChange: (o: boolean) => void; bill: Bill | null; onSave: (b: Bill) => void }) {
  const { data } = useAppData();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [frequency, setFrequency] = useState<BillFrequency>("monthly");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setName(bill?.name ?? "");
    setAmount(bill ? centsToInput(bill.amountCents) : "");
    setDueDate(bill?.dueDate ?? "");
    setFrequency(bill?.frequency ?? "monthly");
    setNotes(bill?.notes ?? "");
    setErrors({});
  }, [open, bill]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const cents = parseAmountToCents(amount);
    if (!name.trim()) errs["name"] = "Give the bill a name.";
    if (cents === null) errs["amount"] = "Enter an amount like 85 or 85.50.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) errs["dueDate"] = "Choose the due date.";
    setErrors(errs);
    if (Object.keys(errs).length || cents === null) return;
    onSave({
      id: bill?.id ?? createId(),
      name: name.trim(),
      amountCents: cents,
      dueDate,
      frequency,
      paid: bill?.paid ?? false,
      notes: notes.trim(),
      createdAt: bill?.createdAt ?? new Date().toISOString(),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{bill ? "Edit bill" : "New bill"}</DialogTitle>
          <DialogDescription>Amounts are in {data.settings.currency}. Change currency in Settings.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Bill name" required error={errors["name"]}>
            {(p) => <Input {...p} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} maxLength={200} autoFocus placeholder="e.g. Phone" />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Amount" required error={errors["amount"]}>
              {(p) => <Input {...p} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputClass} placeholder="0.00" />}
            </Field>
            <Field label="Due date" required error={errors["dueDate"]}>
              {(p) => <Input {...p} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputClass} />}
            </Field>
          </div>
          <Field label="How often" hint="Repeating bills add the next one when you mark them paid.">
            {(p) => (
              <NativeSelect {...p} value={frequency} onChange={(e) => setFrequency(e.target.value as BillFrequency)}>
                {BILL_FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {FREQUENCY_LABELS[f]}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field label="Notes" hint="Optional — never store full card or bank numbers.">
            {(p) => <Textarea {...p} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={5000} className="rounded-xl bg-card text-base" />}
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{bill ? "Save changes" : "Add bill"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
