"use client";

import Link from "next/link";
import { ArrowUpRight, BedDouble, BookOpen, Droplets, Footprints, HandHeart, Moon, Wind, type LucideIcon } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { useAppUI } from "@/components/layout/ui-context";
import { recommendations, type Recommendation } from "@/lib/personalization";
import { cn } from "@/lib/utils";

const KIND: Record<Recommendation["kind"], { icon: LucideIcon; tint: string; label: string }> = {
  movement: { icon: Footprints, tint: "bg-tint-sage text-sage-ink", label: "Gentle movement" },
  rest: { icon: BedDouble, tint: "bg-tint-lavender text-lavender-ink", label: "Rest & recovery" },
  breathing: { icon: Wind, tint: "bg-tint-sage text-sage-ink", label: "Breathing" },
  hydration: { icon: Droplets, tint: "bg-info-bg text-info", label: "Hydration" },
  learn: { icon: BookOpen, tint: "bg-tint-sand text-sand-ink", label: "Learn" },
  sleep: { icon: Moon, tint: "bg-tint-lavender text-lavender-ink", label: "Sleep routine" },
  connect: { icon: HandHeart, tint: "bg-tint-blush text-rose-ink", label: "Support" },
};

export function Recommendations() {
  const { state } = useWellness();
  const ui = useAppUI();
  const recs = recommendations(state);
  return (
    <section aria-labelledby="recs">
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 id="recs" className="font-serif text-2xl text-ink">
          For today
        </h2>
        <p className="text-xs text-ink-subtle">Wellness ideas, not medical advice</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {recs.map((r) => {
          const k = KIND[r.kind];
          const body = (
            <>
              <div className="flex items-start justify-between gap-3">
                <span className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl", k.tint)}>
                  <k.icon aria-hidden className="h-5 w-5" />
                </span>
                {(r.href || r.action) && <ArrowUpRight aria-hidden className="h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
              </div>
              <p className="mt-3 text-xs font-medium text-ink-subtle">
                {k.label}
                {r.minutes ? ` · ${r.minutes} min` : ""}
              </p>
              <p className="mt-0.5 font-semibold text-ink">{r.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{r.body}</p>
              {r.reason && state.privacy.personalization && <p className="mt-3 text-xs text-ink-subtle">Why you&apos;re seeing this: {r.reason.toLowerCase()}</p>}
            </>
          );
          const cls = "group flex h-full flex-col justify-start rounded-card border border-line/70 bg-surface p-5 text-left shadow-soft transition-shadow hover:shadow-lift";
          return (
            <li key={r.id}>
              {r.action === "breathing" ? (
                <button className={cn(cls, "w-full")} onClick={() => ui.open("breathing")}>
                  {body}
                </button>
              ) : r.href ? (
                <Link href={r.href} className={cls}>
                  {body}
                </Link>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
