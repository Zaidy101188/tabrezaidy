"use client";

import Link from "next/link";
import { ChartNoAxesCombined, Droplets, HeartPulse, NotebookPen, Pill, SmilePlus, Wind, type LucideIcon } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { useWellness } from "@/hooks/useWellness";
import type { SheetName } from "@/components/layout/ui-context";
import { cn } from "@/lib/utils";

export interface QuickAction {
  id: string;
  label: string;
  icon: LucideIcon;
  tone: string;
  sheet?: Exclude<SheetName, null | "quick">;
  href?: string;
}

export function useQuickActions(): QuickAction[] {
  const { state } = useWellness();
  const cycle = state.journeys.some((j) => ["cycle", "fertility", "ttc", "menopause"].includes(j)) && !state.journeys.includes("pregnancy");
  return [
    ...(cycle ? [{ id: "period", label: "Log period", icon: Droplets, tone: "bg-tint-blush text-rose-ink", sheet: "period" as const }] : []),
    { id: "symptoms", label: "Log symptoms", icon: HeartPulse, tone: "bg-tint-sage text-sage-ink", sheet: "symptoms" as const },
    { id: "check-in", label: "Daily check-in", icon: SmilePlus, tone: "bg-tint-lavender text-lavender-ink", href: "/app/check-in" },
    ...(state.modules.medications ? [{ id: "med", label: "Add medication", icon: Pill, tone: "bg-tint-sand text-sand-ink", href: "/app/medications#new" }] : []),
    { id: "note", label: "Add note", icon: NotebookPen, tone: "bg-tint-sage text-sage-ink", sheet: "note" as const },
    { id: "insights", label: "View insights", icon: ChartNoAxesCombined, tone: "bg-tint-blush text-rose-ink", href: "/app/insights" },
    ...(!cycle ? [{ id: "breathe", label: "Breathing reset", icon: Wind, tone: "bg-tint-lavender text-lavender-ink", sheet: "breathing" as const }] : []),
  ];
}

export function QuickActionGrid({ onPick, onNavigate, className }: { onPick: (s: Exclude<SheetName, null>) => void; onNavigate?: () => void; className?: string }) {
  const actions = useQuickActions();
  return (
    <ul className={cn("grid grid-cols-3 gap-2 sm:gap-3", className)}>
      {actions.map((a) => {
        const inner = (
          <>
            <span className={cn("inline-flex h-11 w-11 items-center justify-center rounded-2xl", a.tone)}>
              <a.icon aria-hidden className="h-5 w-5" />
            </span>
            <span className="text-center text-[0.8125rem] leading-tight font-medium text-ink">{a.label}</span>
          </>
        );
        const cls = "flex h-full w-full flex-col items-center gap-2 rounded-2xl p-3 transition-colors hover:bg-surface-2";
        return (
          <li key={a.id}>
            {a.href ? (
              <Link href={a.href} className={cls} onClick={onNavigate}>
                {inner}
              </Link>
            ) : (
              <button className={cls} onClick={() => onPick(a.sheet!)}>
                {inner}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function QuickLogSheet({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (s: Exclude<SheetName, null>) => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="What would you like to log?" size="sm">
      <QuickActionGrid onPick={onPick} onNavigate={onClose} />
    </Dialog>
  );
}
