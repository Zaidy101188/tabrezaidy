"use client";

import { useState } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { PERSONA_LABELS } from "@/data/demo";
import type { DemoPersona } from "@/types";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/dialog";

export function DemoBanner() {
  const { state, loadDemo } = useWellness();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const persona = state.demoPersona ?? "cycle";

  return (
    <div className="border-b border-lavender bg-tint-lavender">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm sm:px-6 lg:px-10">
        <p className="flex items-center gap-2 font-medium text-lavender-ink">
          <FlaskConical aria-hidden className="h-4 w-4" />
          Demo data
          <span className="hidden font-normal text-ink-muted sm:inline">— fictional entries so you can explore. Nothing is real.</span>
        </p>
        <div className="ml-auto flex items-center gap-2">
          <label htmlFor="persona" className="text-ink-muted">
            Persona
          </label>
          <select
            id="persona"
            value={persona}
            onChange={(e) => {
              loadDemo(e.target.value as DemoPersona);
              toast(`Switched to "${PERSONA_LABELS[e.target.value as DemoPersona]}" demo`);
            }}
            className="h-8 rounded-full border border-lavender-ink/30 bg-surface px-3 text-sm text-ink"
          >
            {(Object.keys(PERSONA_LABELS) as DemoPersona[]).map((p) => (
              <option key={p} value={p}>
                {PERSONA_LABELS[p]}
              </option>
            ))}
          </select>
          <button onClick={() => setConfirm(true)} className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-medium text-lavender-ink hover:bg-lavender" aria-label="Reset demo data">
            <RotateCcw aria-hidden className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset demo data?"
        confirmLabel="Reset demo"
        onConfirm={() => {
          loadDemo(persona);
          toast("Demo data reset");
        }}
      >
        Any entries you added while exploring will be replaced with fresh demo data for this persona.
      </ConfirmDialog>
    </div>
  );
}
