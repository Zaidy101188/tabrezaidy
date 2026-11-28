"use client";

import Link from "next/link";
import { ArrowRight, Lightbulb, SlidersHorizontal } from "lucide-react";
import { format } from "date-fns";
import { useWellness } from "@/hooks/useWellness";
import { useAppUI } from "@/components/layout/ui-context";
import { Card, CardHeader } from "@/components/ui/card";
import { CycleOverview, MenopauseOverview, PostpartumOverview, PregnancyOverview, WellnessOverview } from "@/components/dashboard/overviews";
import { CheckInForm } from "@/components/dashboard/check-in-form";
import { Recommendations } from "@/components/dashboard/recommendations";
import { Upcoming } from "@/components/dashboard/upcoming";
import { QuickActionGrid } from "@/components/dashboard/quick-log";
import { ArticleCard } from "@/components/library/article-card";
import { overviewOrder, libraryCategoriesFor, type OverviewKind } from "@/lib/personalization";
import { buildInsights } from "@/lib/insights";
import { ARTICLES } from "@/data/library";
import { greeting, todayKey } from "@/lib/utils";

const OVERVIEW: Record<OverviewKind, () => React.ReactElement> = {
  cycle: CycleOverview,
  pregnancy: PregnancyOverview,
  postpartum: PostpartumOverview,
  menopause: MenopauseOverview,
  wellness: WellnessOverview,
};

const MESSAGES = [
  "Your body, your rhythm.",
  "Small check-ins add up to a clearer picture.",
  "There's no perfect day to log — any day counts.",
  "Rest is part of the plan, too.",
];

export default function HomePage() {
  const { state } = useWellness();
  const ui = useAppUI();
  const order = overviewOrder(state);
  const [primary, ...secondary] = order;
  const Primary = OVERVIEW[primary];
  const insight = buildInsights(state, "month").find((i) => i.kind !== "consistency");
  const cats = libraryCategoriesFor(state.journeys);
  const reads = ARTICLES.filter((a) => cats.includes(a.category)).slice(0, 3);
  const name = state.profile.displayName;
  const message = MESSAGES[new Date().getDate() % MESSAGES.length];
  const checkedIn = state.checkIns.some((c) => c.date === todayKey());

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-ink-muted">{format(new Date(), "EEEE d MMMM")}</p>
          <h1 className="mt-1 font-serif text-[2.4rem] leading-[1.05] text-ink sm:text-5xl">
            {greeting()}
            {name ? `, ${name}` : ""}.
          </h1>
          <p className="mt-2 text-[0.9375rem] text-ink-muted sm:text-base">
            <span className="font-serif text-lg text-ink italic">{message}</span>
            {!checkedIn && <> Let&apos;s check in with how you&apos;re feeling today.</>}
          </p>
        </div>
        <Link href="/app/settings#journey" className="inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-sm text-ink-muted hover:bg-surface-2 hover:text-ink sm:self-auto">
          <SlidersHorizontal aria-hidden className="h-4 w-4" /> Personalise
        </Link>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section aria-label="Today's overview" className="animate-fade-up">
            <Primary />
          </section>

          <Card id="check-in">
            <CardHeader eyebrow="Daily check-in" title={checkedIn ? "Thanks for checking in" : "How are you, really?"} />
            <CheckInForm compact />
          </Card>

          {secondary.map((k) => {
            const C = OVERVIEW[k];
            return (
              <section key={k} aria-label={`${k} overview`}>
                <C />
              </section>
            );
          })}

          <Recommendations />
        </div>

        <aside className="space-y-6 lg:col-span-4" aria-label="Shortcuts and upcoming">
          <Card padded={false} className="p-3 sm:p-4">
            <h2 className="px-2 pt-1 pb-2 text-[1.0625rem] font-semibold text-ink">Quick actions</h2>
            <QuickActionGrid onPick={ui.open} />
          </Card>
          <Upcoming />
          {insight && (
            <Card tone="lavender">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-lavender-ink uppercase">
                <Lightbulb aria-hidden className="h-4 w-4" /> Insight
              </p>
              <p className="mt-2 font-semibold text-ink">{insight.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{insight.text}</p>
              <Link href="/app/insights" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                All insights <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </Card>
          )}
          {reads.length > 0 && (
            <Card>
              <CardHeader
                title="Picked for your journey"
                action={
                  <Link href="/app/library" className="text-sm font-semibold text-primary hover:underline">
                    Library
                  </Link>
                }
              />
              <ul className="-mx-2 space-y-1">
                {reads.map((a) => (
                  <li key={a.slug}>
                    <ArticleCard article={a} layout="horizontal" />
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
