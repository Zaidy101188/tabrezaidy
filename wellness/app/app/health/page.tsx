"use client";

import Link from "next/link";
import { Activity, Baby, BookOpen, CalendarDays, CalendarHeart, ChevronRight, HeartPulse, Leaf, MessagesSquare, Pill, Sparkles, Sprout, Stethoscope, type LucideIcon } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { MODULES, isModuleActive, type ModuleLink } from "@/lib/personalization";
import { cn } from "@/lib/utils";

const ICONS: Record<string, { icon: LucideIcon; tint: string }> = {
  cycle: { icon: CalendarHeart, tint: "bg-tint-blush text-rose-ink" },
  calendar: { icon: CalendarDays, tint: "bg-tint-blush text-rose-ink" },
  fertility: { icon: Sprout, tint: "bg-tint-sage text-sage-ink" },
  pregnancy: { icon: Baby, tint: "bg-tint-sand text-sand-ink" },
  postpartum: { icon: HeartPulse, tint: "bg-tint-blush text-rose-ink" },
  menopause: { icon: Leaf, tint: "bg-tint-sage text-sage-ink" },
  "check-in": { icon: Activity, tint: "bg-tint-lavender text-lavender-ink" },
  appointments: { icon: Stethoscope, tint: "bg-tint-lavender text-lavender-ink" },
  medications: { icon: Pill, tint: "bg-tint-sand text-sand-ink" },
  library: { icon: BookOpen, tint: "bg-tint-sand text-sand-ink" },
  assistant: { icon: Sparkles, tint: "bg-tint-sage text-sage-ink" },
  community: { icon: MessagesSquare, tint: "bg-tint-lavender text-lavender-ink" },
};

function Tile({ m, muted }: { m: ModuleLink; muted?: boolean }) {
  const I = ICONS[m.id];
  return (
    <Link href={m.href} className={cn("group flex items-center gap-4 rounded-2xl border border-line/70 bg-surface p-4 shadow-soft transition-shadow hover:shadow-lift", muted && "bg-surface/60 shadow-none")}>
      <span className={cn("inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", I.tint)}>
        <I.icon aria-hidden className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{m.label}</span>
        <span className="block text-sm text-ink-muted">{m.description}</span>
      </span>
      <ChevronRight aria-hidden className="h-5 w-5 text-ink-subtle transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export default function HealthHub() {
  const { state } = useWellness();
  const journeyMods = MODULES.filter((m) => m.journeys !== "all" && isModuleActive(m, state));
  const tools = MODULES.filter((m) => m.journeys === "all" && isModuleActive(m, state));
  const others = MODULES.filter((m) => m.journeys !== "all" && !isModuleActive(m, state));

  return (
    <div>
      <PageHeader eyebrow="Health" title="Your health tools" description="Everything for your current journey, plus tools you can use any time." />
      {journeyMods.length > 0 && (
        <section aria-labelledby="h-journey" className="mb-8">
          <h2 id="h-journey" className="mb-3 text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">
            Your journey
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {journeyMods.map((m) => (
              <li key={m.id}>
                <Tile m={m} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="h-tools" className="mb-8">
        <h2 id="h-tools" className="mb-3 text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">
          Tools
        </h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {tools.map((m) => (
            <li key={m.id}>
              <Tile m={m} />
            </li>
          ))}
        </ul>
      </section>
      {others.length > 0 && (
        <section aria-labelledby="h-other">
          <h2 id="h-other" className="mb-1 text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">
            Other modules
          </h2>
          <p className="mb-3 text-sm text-ink-muted">
            Not part of your current journey. You can explore them, or{" "}
            <Link href="/app/settings#journey" className="font-semibold text-primary hover:underline">
              change your journey
            </Link>
            .
          </p>
          <ul className="grid gap-3 md:grid-cols-2">
            {others.map((m) => (
              <li key={m.id}>
                <Tile m={m} muted />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
