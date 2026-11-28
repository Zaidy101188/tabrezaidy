"use client";

import { Phone } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/feedback";

const SIGNS = [
  "Thoughts of harming yourself or someone else",
  "Chest pain, or difficulty breathing",
  "Very heavy bleeding — soaking a pad an hour, or large clots",
  "In pregnancy: your baby's movements have slowed, stopped or changed",
  "A severe headache with vision changes, or sudden swelling",
  "Fever with severe pain, or feeling very unwell after giving birth",
  "Fainting, a seizure, or confusion",
];

export function UrgentHelpDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Urgent help" description="Wren can't assess emergencies. If you're worried, get help now.">
      <div className="space-y-5">
        <Notice tone="caution" title="If this is an emergency, call your local emergency number now.">
          For example 999 (UK), 911 (US/Canada), 112 (EU), 000 (Australia). Don&apos;t wait for an app, and don&apos;t wait until tomorrow.
        </Notice>
        <div>
          <h3 className="mb-2 font-semibold text-ink">Seek urgent medical help for:</h3>
          <ul className="space-y-2">
            {SIGNS.map((s) => (
              <li key={s} className="flex gap-2.5 text-[0.9375rem] text-ink">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-caution" />
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-surface-2 p-4">
          <h3 className="font-semibold text-ink">Not an emergency, but worried?</h3>
          <p className="mt-1 text-sm text-ink-muted">Contact your GP, midwife, maternity unit or a non-emergency medical advice line (for example NHS 111 in England).</p>
        </div>
        <div className="rounded-2xl bg-tint-lavender p-4">
          <h3 className="font-semibold text-ink">Struggling emotionally?</h3>
          <p className="mt-1 text-sm text-ink-muted">You deserve support. In the UK, Samaritans are available any time on 116 123. Elsewhere, search for a crisis line in your country.</p>
          <a href="tel:116123" className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-surface px-4 text-sm font-medium text-ink">
            <Phone aria-hidden className="h-4 w-4" /> Call 116 123 (UK)
          </a>
        </div>
      </div>
    </Dialog>
  );
}
