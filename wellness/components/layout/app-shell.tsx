"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  Activity,
  BookOpen,
  CalendarDays,
  CalendarHeart,
  ChartNoAxesCombined,
  CircleUserRound,
  Heart,
  Home,
  LifeBuoy,
  MessagesSquare,
  NotebookPen,
  Pill,
  Plus,
  ShieldCheck,
  Sparkles,
  Sprout,
  Baby,
  HeartPulse,
  Leaf,
  Settings,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { Logo } from "@/components/illustrations";
import { cn } from "@/lib/utils";
import { AppUIContext, type SheetName } from "./ui-context";
import { QuickLogSheet } from "@/components/dashboard/quick-log";
import { LogPeriodDialog } from "@/components/cycle/log-period";
import { LogSymptomsDialog } from "@/components/dashboard/log-symptoms";
import { QuickNoteDialog } from "@/components/journal/quick-note";
import { BreathingDialog } from "@/components/dashboard/breathing";
import { UrgentHelpDialog } from "./urgent-help";
import { WelcomeGate } from "./welcome-gate";
import { DemoBanner } from "./demo-banner";
import { LoadingCard } from "@/components/ui/feedback";
import { Badge } from "@/components/ui/feedback";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match?: (p: string) => boolean;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state, hydrated } = useWellness();
  const pathname = usePathname();
  const router = useRouter();
  const [sheet, setSheet] = useState<SheetName>(null);
  const open = useCallback((s: Exclude<SheetName, null>) => setSheet(s), []);
  const close = useCallback(() => setSheet(null), []);
  const ui = useMemo(() => ({ open, close }), [open, close]);

  const j = state.journeys;
  const journeyNav: NavItem[] = [
    ...(j.some((x) => ["cycle", "fertility", "ttc"].includes(x)) && !j.includes("pregnancy") ? [{ href: "/app/cycle", label: "Cycle", icon: CalendarHeart }, { href: "/app/calendar", label: "Calendar", icon: CalendarDays }] : []),
    ...(j.includes("fertility") || j.includes("ttc") ? [{ href: "/app/fertility", label: "Fertility", icon: Sprout }] : []),
    ...(j.includes("pregnancy") ? [{ href: "/app/pregnancy", label: "Pregnancy", icon: Baby }] : []),
    ...(j.includes("postpartum") ? [{ href: "/app/postpartum", label: "Postpartum", icon: HeartPulse }] : []),
    ...(j.includes("menopause") ? [{ href: "/app/menopause", label: "Menopause", icon: Leaf }] : []),
  ];

  const groups: { label: string; items: NavItem[] }[] = [
    { label: "Today", items: [{ href: "/app", label: "Home", icon: Home, match: (p) => p === "/app" }, { href: "/app/check-in", label: "Daily check-in", icon: Activity }] },
    ...(journeyNav.length ? [{ label: "Your journey", items: journeyNav }] : []),
    {
      label: "Track & plan",
      items: [
        { href: "/app/journal", label: "Journal", icon: NotebookPen },
        { href: "/app/insights", label: "Insights", icon: ChartNoAxesCombined },
        { href: "/app/appointments", label: "Appointments", icon: Stethoscope },
        ...(state.modules.medications ? [{ href: "/app/medications", label: "Medications", icon: Pill }] : []),
      ],
    },
    {
      label: "Learn & connect",
      items: [
        { href: "/app/library", label: "Library", icon: BookOpen },
        ...(state.modules.assistant ? [{ href: "/app/assistant", label: "Assistant", icon: Sparkles }] : []),
        ...(state.modules.community ? [{ href: "/app/community", label: "Community", icon: MessagesSquare }] : []),
      ],
    },
  ];

  const mobileNav: NavItem[] = [
    { href: "/app", label: "Home", icon: Home, match: (p) => p === "/app" },
    {
      href: "/app/health",
      label: "Health",
      icon: Heart,
      match: (p) => ["/app/health", "/app/cycle", "/app/calendar", "/app/fertility", "/app/pregnancy", "/app/postpartum", "/app/menopause", "/app/check-in", "/app/appointments", "/app/medications", "/app/library", "/app/assistant", "/app/community"].some((x) => p.startsWith(x)),
    },
    { href: "/app/journal", label: "Journal", icon: NotebookPen },
    { href: "/app/insights", label: "Insights", icon: ChartNoAxesCombined },
    { href: "/app/profile", label: "Profile", icon: CircleUserRound, match: (p) => ["/app/profile", "/app/settings", "/app/privacy"].some((x) => p.startsWith(x)) },
  ];

  const path = pathname.replace(/\/$/, "") || "/app";
  const isActive = (n: NavItem) => (n.match ? n.match(path) : path === n.href || path.startsWith(n.href + "/"));

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <LoadingCard label="Loading your space" />
      </div>
    );
  }

  if (!state.onboarded) return <WelcomeGate onStart={() => router.push("/onboarding")} />;

  const storageLabel = state.privacy.storage === "device" ? "Saved on this device" : "This session only";

  return (
    <AppUIContext.Provider value={ui}>
      <a href="#main" className="sr-only z-[100] rounded-full bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <div className="min-h-dvh lg:grid lg:grid-cols-[272px_1fr]">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line/80 bg-surface/60 lg:flex" aria-label="Primary">
          <div className="px-6 pt-6 pb-5">
            <Link href="/app" aria-label="Wren home">
              <Logo />
            </Link>
          </div>
          <nav className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-3 pb-6">
            {groups.map((g) => (
              <div key={g.label}>
                <p className="mb-1.5 px-3 text-[0.6875rem] font-semibold tracking-[0.12em] text-ink-subtle uppercase">{g.label}</p>
                <ul className="space-y-0.5">
                  {g.items.map((n) => {
                    const active = isActive(n);
                    return (
                      <li key={n.href}>
                        <Link
                          href={n.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.9375rem] transition-colors",
                            active ? "bg-primary-soft font-semibold text-primary" : "text-ink-muted hover:bg-surface-2 hover:text-ink",
                          )}
                        >
                          <n.icon aria-hidden className="h-[1.15rem] w-[1.15rem]" strokeWidth={active ? 2.2 : 1.8} />
                          {n.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
          <div className="space-y-1 border-t border-line/80 p-3">
            <Link href="/app/privacy" className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.9375rem]", path.startsWith("/app/privacy") ? "bg-primary-soft font-semibold text-primary" : "text-ink-muted hover:bg-surface-2 hover:text-ink")}>
              <ShieldCheck aria-hidden className="h-[1.15rem] w-[1.15rem]" /> Privacy
            </Link>
            <Link href="/app/settings" className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.9375rem]", path.startsWith("/app/settings") || path.startsWith("/app/profile") ? "bg-primary-soft font-semibold text-primary" : "text-ink-muted hover:bg-surface-2 hover:text-ink")}>
              <Settings aria-hidden className="h-[1.15rem] w-[1.15rem]" /> Profile & settings
            </Link>
            <button onClick={() => open("urgent")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[0.9375rem] text-caution hover:bg-caution-bg">
              <LifeBuoy aria-hidden className="h-[1.15rem] w-[1.15rem]" /> Urgent help
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          {state.isDemo && <DemoBanner />}
          {/* Top bar */}
          <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-3 px-4 sm:px-6 lg:px-10">
              <Link href="/app" className="lg:hidden" aria-label="Wren home">
                <Logo />
              </Link>
              <div className="hidden min-w-0 flex-1 lg:block">
                <Link href="/app/privacy" className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-ink-muted hover:text-ink">
                  <ShieldCheck aria-hidden className="h-3.5 w-3.5 text-sage-ink" />
                  Private · {storageLabel}
                </Link>
              </div>
              <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                <Link href="/app/privacy" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-sage-ink hover:bg-surface-2 lg:hidden" aria-label={`Privacy: ${storageLabel}`}>
                  <ShieldCheck className="h-5 w-5" />
                </Link>
                <button onClick={() => open("urgent")} className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-caution hover:bg-caution-bg lg:hidden" aria-label="Urgent help">
                  <LifeBuoy className="h-5 w-5" />
                </button>
                <button onClick={() => open("quick")} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary pr-4 pl-3 text-sm font-medium text-on-primary hover:bg-primary-hover">
                  <Plus aria-hidden className="h-4.5 w-4.5" /> Log
                </button>
                <Link href="/app/settings" className="ml-1 hidden h-10 w-10 items-center justify-center rounded-full bg-tint-lavender font-serif text-lg text-lavender-ink lg:inline-flex" aria-label="Profile and settings">
                  {(state.profile.displayName || "Y").slice(0, 1).toUpperCase()}
                </Link>
              </div>
            </div>
          </header>

          <main id="main" tabIndex={-1} className="privacy-guard mx-auto w-full max-w-[1240px] flex-1 px-4 pt-6 pb-32 focus:outline-none sm:px-6 sm:pt-8 lg:px-10 lg:pb-16">
            {children}
          </main>
          <footer className="hidden border-t border-line/70 px-10 py-5 text-xs text-ink-subtle lg:block">
            <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2">
              <p>Wren offers general wellness information and is not a medical device. It doesn&apos;t replace advice from a healthcare professional.</p>
              <p className="flex items-center gap-2">
                <Badge tone="neutral">Prototype</Badge> Data never leaves this browser.
              </p>
            </div>
          </footer>
        </div>
      </div>

      {/* Bottom nav (mobile/tablet) */}
      <nav aria-label="Primary" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-surface/95 backdrop-blur-md lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {mobileNav.map((n) => {
            const active = isActive(n);
            return (
              <li key={n.href}>
                <Link href={n.href} aria-current={active ? "page" : undefined} className={cn("flex flex-col items-center gap-1 pt-2.5 pb-1.5 text-[0.6875rem] font-medium", active ? "text-primary" : "text-ink-subtle")}>
                  <span className={cn("inline-flex h-8 w-14 items-center justify-center rounded-full transition-colors", active && "bg-primary-soft")}>
                    <n.icon aria-hidden className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
                  </span>
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <QuickLogSheet open={sheet === "quick"} onClose={close} onPick={(s) => setSheet(s)} />
      <LogPeriodDialog open={sheet === "period"} onClose={close} />
      <LogSymptomsDialog open={sheet === "symptoms"} onClose={close} />
      <QuickNoteDialog open={sheet === "note"} onClose={close} />
      <BreathingDialog open={sheet === "breathing"} onClose={close} />
      <UrgentHelpDialog open={sheet === "urgent"} onClose={close} />
    </AppUIContext.Provider>
  );
}

