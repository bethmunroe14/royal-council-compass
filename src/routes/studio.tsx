import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Archive, ArchiveRestore, ArrowRight, MessageSquare, Palette, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/app/PageHeader";
import { DataGate } from "@/components/app/DataGate";
import { Notice } from "@/components/app/Notice";
import { Mascot } from "@/components/app/Mascot";
import { PersonaAvatar } from "@/components/app/PersonaAvatar";
import { ReorderButtons } from "@/components/app/ReorderButtons";
import { ConfirmDialog } from "@/components/app/ConfirmDialog";
import { PersonaDialog } from "@/features/council/PersonaDialog";
import {
  archiveCouncilMember,
  deleteCustomMember,
  moveCouncilMember,
  restoreCouncilMember,
  saveCustomMember,
} from "@/features/council/manage";
import { useAppData } from "@/state/app-data";
import { useCouncil } from "@/state/council";
import type { CustomPersona } from "@/core/schema";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Character Studio — I’m Ready" },
      { name: "description", content: "Create, edit, reorder and manage custom Royal AI Council characters and preview the I’m Ready mascot slot." },
      { property: "og:title", content: "Character Studio — I’m Ready" },
      { property: "og:description", content: "Design custom Council characters and view the reserved mascot slot." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudioPage,
});

function StudioPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CustomPersona | null>(null);
  const { data, update } = useAppData();
  const council = useCouncil();

  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        icon={Palette}
        eyebrow="Character Studio"
        title="Characters & Mascot"
        description="Create new Royal AI Council members with your own icon or image, specialty, and personality. All 24 built-in members stay safe."
        actions={
          <Button size="lg" onClick={openNew}>
            <Plus /> Create a character
          </Button>
        }
      />

      <Notice variant="not-connected" title="Local character profiles — demo chat only">
        Characters created here are saved in this browser and use local sample replies — live AI is not connected.
        Founder plan note: essential AI remains free; custom AI assistants are planned as a future Premium feature.
      </Notice>

      {/* Reserved Mascot Slot */}
      <section aria-labelledby="mascot-slot-title" className="surface-card grid items-center gap-6 p-6 md:grid-cols-[auto_1fr]">
        <div className="flex justify-center">
          <Mascot size="lg" showSlotLabel />
        </div>
        <div className="space-y-2">
          <Badge variant="outline">Official Mascot Slot</Badge>
          <h2 id="mascot-slot-title" className="text-2xl font-semibold">Original unicorn mascot reserved</h2>
          <p className="text-sm text-muted-foreground">
            This slot is held for Beth’s exact turquoise-blue winged unicorn (silver horn, pink speckles, copper/orange
            striped mane, blue wings and blue headphones). A neutral placeholder stays here until the original artwork
            file is uploaded — no substitute character is invented.
          </p>
        </div>
      </section>

      <DataGate>
        <StudioRoster
          onNew={openNew}
          onEdit={(id) => {
            const found = data.custom.personas.find((p) => p.id === id) ?? null;
            if (!found) return;
            setEditing(found);
            setOpen(true);
          }}
        />
      </DataGate>

      <PersonaDialog
        open={open}
        onOpenChange={setOpen}
        member={editing}
        takenNames={council.all.filter((m) => m.id !== editing?.id).map((m) => m.name)}
        onSave={(m) => {
          update((d) => saveCustomMember(d, m));
          toast.success(editing ? `${m.name} updated` : `${m.name} added to the Royal AI Council`);
        }}
      />
    </div>
  );
}

function StudioRoster({ onNew, onEdit }: { onNew: () => void; onEdit: (id: string) => void }) {
  const { update } = useAppData();
  const council = useCouncil();
  const customActive = council.active.filter((m) => m.source === "custom");

  return (
    <div className="space-y-8">
      <section aria-labelledby="custom-chars-title" className="surface-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="custom-chars-title" className="text-xl font-semibold">Your custom characters ({customActive.length})</h2>
            <p className="text-sm text-muted-foreground">No member limit. Every character you create gets its own chat page and can join Council meetings.</p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/council"><Sparkles /> Open Royal AI Council <ArrowRight /></Link>
          </Button>
        </div>

        {customActive.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-6 text-center">
            <p className="font-bold">No custom characters yet</p>
            <p className="mt-1 text-sm text-muted-foreground">All 24 original Council members are ready to chat, or create your own character now.</p>
            <Button className="mt-4" onClick={onNew}><Plus /> Create your first character</Button>
          </div>
        ) : (
          <ul className="space-y-2">
            {customActive.map((m) => {
              const idx = council.active.findIndex((x) => x.id === m.id);
              return (
                <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
                  <PersonaAvatar persona={m} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{m.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{m.specialty}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/council/$personaId" params={{ personaId: m.id }}><MessageSquare /> Chat</Link>
                    </Button>
                    <ReorderButtons
                      label={m.name}
                      canUp={idx > 0}
                      canDown={idx < council.active.length - 1}
                      onMove={(dir) => update((d) => moveCouncilMember(d, m.id, dir))}
                    />
                    <Button variant="outline" size="sm" onClick={() => onEdit(m.id)} aria-label={`Edit ${m.name}`}><Pencil /> Edit</Button>
                    <Button variant="ghost" size="sm" onClick={() => { update((d) => archiveCouncilMember(d, m.id)); toast.success(`${m.name} archived`); }}>
                      <Archive /> Archive
                    </Button>
                    <ConfirmDialog
                      trigger={<Button variant="ghost" size="sm" aria-label={`Delete ${m.name}`}><Trash2 /> Delete</Button>}
                      title={`Delete ${m.name}?`}
                      description="This permanently removes this custom character and its demo chat from this browser."
                      onConfirm={() => { update((d) => deleteCustomMember(d, m.id)); toast.success(`${m.name} deleted`); }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {council.archived.length > 0 && (
        <section aria-labelledby="archived-chars-title" className="surface-card space-y-3 p-6">
          <h2 id="archived-chars-title" className="text-xl font-semibold">Archived characters ({council.archived.length})</h2>
          <ul className="space-y-2">
            {council.archived.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/40 p-3">
                <PersonaAvatar persona={m} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{m.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{m.specialty}</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => { update((d) => restoreCouncilMember(d, m.id)); toast.success(`${m.name} restored`); }}>
                  <ArchiveRestore /> Restore
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}