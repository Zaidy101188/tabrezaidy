"use client";

import Link from "next/link";
import { Bell, ChevronRight, Download, HelpCircle, LifeBuoy, Palette, ShieldCheck, SlidersHorizontal, UserRound, LayoutGrid, type LucideIcon } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { useAppUI } from "@/components/layout/ui-context";
import { Badge } from "@/components/ui/feedback";
import { journeyMeta } from "@/lib/constants";

const LINKS: { href: string; label: string; icon: LucideIcon; sub?: string }[] = [
  { href: "/app/settings#profile", label: "Personal profile", icon: UserRound },
  { href: "/app/settings#journey", label: "Health journey", icon: SlidersHorizontal },
  { href: "/app/settings#tracking", label: "Tracking & features", icon: LayoutGrid },
  { href: "/app/settings#notifications", label: "Notifications", icon: Bell },
  { href: "/app/privacy", label: "Privacy dashboard", icon: ShieldCheck, sub: "Consent, storage, deletion" },
  { href: "/app/settings#appearance", label: "Appearance & accessibility", icon: Palette },
  { href: "/app/settings#data", label: "Export my data", icon: Download },
  { href: "/app/settings#help", label: "Help, terms & privacy policy", icon: HelpCircle },
];

export default function ProfilePage() {
  const { state } = useWellness();
  const ui = useAppUI();
  const name = state.profile.displayName || "You";
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-4">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-tint-lavender font-serif text-3xl text-lavender-ink">{name.slice(0, 1).toUpperCase()}</span>
        <div>
          <h1 className="font-serif text-3xl text-ink">{name}</h1>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {state.journeys.map((j) => (
              <li key={j}>
                <Badge tone="neutral">{journeyMeta(j).short}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ul className="mt-8 divide-y divide-line overflow-hidden rounded-card border border-line/70 bg-surface shadow-soft">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex items-center gap-4 px-5 py-4 hover:bg-surface-2">
              <l.icon aria-hidden className="h-5 w-5 text-ink-muted" />
              <span className="flex-1">
                <span className="block font-medium text-ink">{l.label}</span>
                {l.sub && <span className="block text-sm text-ink-muted">{l.sub}</span>}
              </span>
              <ChevronRight aria-hidden className="h-5 w-5 text-ink-subtle" />
            </Link>
          </li>
        ))}
      </ul>
      <button onClick={() => ui.open("urgent")} className="mt-6 flex w-full items-center gap-4 rounded-card bg-caution-bg px-5 py-4 text-left text-caution">
        <LifeBuoy aria-hidden className="h-5 w-5" />
        <span className="font-semibold">Urgent help</span>
      </button>
      <p className="mt-8 text-center text-xs text-ink-subtle">Wren prototype · general wellness information, not medical advice.</p>
    </div>
  );
}
