"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Droplets, HeartPulse, StopCircle } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { useAppUI } from "@/components/layout/ui-context";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Badge, EmptyState, Notice } from "@/components/ui/feedback";
import { Stat } from "@/components/ui/controls";
import { useToast } from "@/components/ui/toast";
import { CycleRing } from "@/components/cycle/cycle-ring";
import { LogPeriodDialog } from "@/components/cycle/log-period";
import { ChartFrame, Bars } from "@/components/insights/charts";
import { EstimateNote } from "@/components/dashboard/overviews";
import { phaseForDay, sortPeriods, summarizeCycle } from "@/lib/cycle";
import { PHASE_INFO, type Phase } from "@/lib/constants";
import { buildInsights } from "@/lib/insights";
import { daysBetween, fmtDay, plural, todayKey } from "@/lib/utils";
import type { PeriodLog } from "@/types";

export default function CyclePage() {
  const { state, upsert } = useWellness();
  const ui = useAppUI();
  const toast = useToast();
  const [editing, setEditing] = useState<PeriodLog | undefined>();
  const [periodOpen, setPeriodOpen] = useState(false);
  const c = useMemo(() => summarizeCycle(state.periods, state.profile), [state.periods, state.profile]);
  const showFertile = state.journeys.includes("fertility") || state.journeys.includes("ttc");
  const ongoing = sortPeriods(state.periods).at(-1);
  const isOngoing = ongoing && !ongoing.end && ongoing.start <= todayKey();

  const history = [...c.cycles].reverse().slice(0, 8);
  const maxLen = Math.max(35, ...history.map((h) => h.length ?? c.avgCycle));
  const lengthData = c.cycles
    .filter((x) => x.length)
    .slice(-8)
    .map((x) => ({ label: fmtDay(x.start, "MMM"), length: x.length, period: x.periodDays }));

  // Symptom frequency by estimated phase (descriptive only)
  const byPhase = useMemo(() => {
    const starts = sortPeriods(state.periods).map((p) => p.start);
    const counts: Record<Phase, Record<string, number>> = { menstrual: {}, follicular: {}, ovulation: {}, luteal: {} };
    for (const ci of state.checkIns) {
      const st = [...starts].reverse().find((s) => s <= ci.date);
      if (!st) continue;
      const day = daysBetween(st, ci.date) + 1;
      if (day > c.avgCycle + 7) continue;
      const ph = phaseForDay(day, c.avgCycle, c.avgPeriod);
      ci.symptoms.forEach((s) => (counts[ph][s] = (counts[ph][s] ?? 0) + 1));
    }
    return (Object.keys(counts) as Phase[]).map((p) => ({ phase: p, top: Object.entries(counts[p]).sort((a, b) => b[1] - a[1]).slice(0, 3) }));
  }, [state.checkIns, state.periods, c.avgCycle, c.avgPeriod]);

  const insights = buildInsights(state, "quarter").filter((i) => i.kind === "cycle" || i.kind === "review" || i.kind === "pattern");

  if (state.journeys.includes("pregnancy")) {
    return (
      <div>
        <PageHeader eyebrow="Cycle" title="Cycle tracking is paused" />
        <Notice tone="info" title="You're in the pregnancy journey" action={<ButtonLink href="/app/pregnancy" size="sm">Go to pregnancy</ButtonLink>}>
          Your cycle history is kept safely and will return if you change your journey in settings.
        </Notice>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Cycle"
        title="Your cycle"
        description="Phases, history and patterns from what you've logged. Every prediction here is an estimate."
        actions={
          <>
            {isOngoing ? (
              <Button
                variant="secondary"
                icon={<StopCircle aria-hidden className="h-4 w-4" />}
                onClick={() => {
                  upsert("periods", { ...ongoing!, end: todayKey() });
                  toast("Period marked as ended today");
                }}
              >
                Period ended today
              </Button>
            ) : (
              <Button
                icon={<Droplets aria-hidden className="h-4 w-4" />}
                onClick={() => {
                  setEditing(undefined);
                  setPeriodOpen(true);
                }}
              >
                Log period
              </Button>
            )}
            <Button variant="secondary" icon={<HeartPulse aria-hidden className="h-4 w-4" />} onClick={() => ui.open("symptoms")}>
              Log symptoms
            </Button>
            <ButtonLink href="/app/calendar" variant="ghost" icon={<CalendarDays aria-hidden className="h-4 w-4" />}>
              Calendar
            </ButtonLink>
          </>
        }
      />

      {!c.hasData ? (
        <EmptyState
          icon={Droplets}
          title="No periods logged yet"
          action={
            <Button onClick={() => setPeriodOpen(true)} icon={<Droplets aria-hidden className="h-4 w-4" />}>
              Log your last period
            </Button>
          }
        >
          Add the first day of your most recent period. After two or three cycles Wren can show your averages and trends.
        </EmptyState>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <Card className="grain">
              <CycleRing length={c.avgCycle} period={c.avgPeriod} day={c.cycleDay} current={c.phase} showFertile={showFertile} size={280} />
            </Card>
            <div className="space-y-6">
              <Card tone="blush">
                <p className="text-sm text-ink-muted">Next period (estimated)</p>
                <p className="mt-1 font-serif text-4xl text-ink">{fmtDay(c.nextPeriod!, "EEEE d MMM")}</p>
                <p className="mt-1 text-ink-muted">{c.lateBy ? `${plural(c.lateBy, "day")} later than your average` : `In ${plural(c.daysUntilNext!, "day")}`}</p>
                <div className="mt-5 grid grid-cols-3 gap-4 border-t border-rose/30 pt-5">
                  <Stat label="Avg. cycle" value={c.avgCycle} sub="days" />
                  <Stat label="Avg. period" value={c.avgPeriod} sub="days" />
                  <Stat label="Variation" value={c.variability ? c.variability.range : "—"} sub={c.variability ? "days, last cycles" : "needs 2+ cycles"} />
                </div>
              </Card>
              {showFertile && c.fertileStart && (
                <Card tone="lavender">
                  <p className="text-sm text-ink-muted">Estimated fertile window</p>
                  <p className="mt-1 font-serif text-3xl text-ink">
                    {fmtDay(c.fertileStart, "d MMM")} – {fmtDay(c.fertileEnd!, "d MMM")}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">Ovulation estimated around {fmtDay(c.ovulation!, "EEEE d MMM")}</p>
                  <Link href="/app/fertility" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
                    Fertility details
                  </Link>
                </Card>
              )}
              <Notice tone="info" compact>
                Predictions are {c.basedOn === "history" ? "based on your last cycles" : c.basedOn === "profile" ? "based on the cycle length you entered" : "using a typical 28-day cycle until you log more"}. They can&apos;t be relied on for contraception.
              </Notice>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Cycle history" description="Period days and full cycle length, most recent first" />
              <ul className="space-y-3">
                {history.map((h, i) => {
                  const len = h.length ?? (i === 0 ? c.cycleDay! : c.avgCycle);
                  const period = sortPeriods(state.periods).find((p) => p.start === h.start);
                  return (
                    <li key={h.start}>
                      <button
                        className="group w-full rounded-xl p-2 text-left hover:bg-surface-2"
                        onClick={() => {
                          setEditing(period);
                          setPeriodOpen(true);
                        }}
                        aria-label={`Cycle starting ${fmtDay(h.start, "d MMMM yyyy")}: ${h.length ? `${h.length} days` : "current cycle"}, period ${h.periodDays} days. Edit period.`}
                      >
                        <div className="mb-1.5 flex items-center justify-between text-sm">
                          <span className="font-medium text-ink">
                            {fmtDay(h.start, "d MMM yyyy")} {!h.length && <Badge tone="forest">Current</Badge>}
                          </span>
                          <span className="text-ink-muted tabular-nums">{h.length ? `${h.length} days` : `Day ${c.cycleDay}`}</span>
                        </div>
                        <div className="flex h-3 overflow-hidden rounded-full bg-surface-3" aria-hidden style={{ width: `${(len / maxLen) * 100}%`, minWidth: "20%" }}>
                          <span className="h-full bg-rose" style={{ width: `${(h.periodDays / len) * 100}%` }} />
                          <span className={h.length ? "h-full flex-1 bg-sand" : "h-full flex-1 bg-sand/60"} />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 flex gap-4 text-xs text-ink-muted" aria-hidden>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-4 rounded-full bg-rose" /> Period
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-4 rounded-full bg-sand" /> Rest of cycle
                </span>
              </div>
            </Card>

            {lengthData.length >= 2 ? (
              <ChartFrame
                title="Cycle length trend"
                description="Days per cycle, with period length"
                summary={`Cycle lengths: ${lengthData.map((d) => `${d.label} ${d.length} days`).join(", ")}.`}
                series={[
                  { key: "period", label: "Period length", color: "var(--rose)", format: (v) => `${v} days` },
                  { key: "length", label: "Cycle length", color: "var(--sand)", format: (v) => `${v} days` },
                ]}
                data={lengthData}
              >
                <Bars
                  data={lengthData}
                  series={[
                    { key: "period", label: "Period length", color: "var(--rose)" },
                    { key: "length", label: "Cycle length", color: "var(--sand)" },
                  ]}
                  height={340}
                />
              </ChartFrame>
            ) : (
              <EmptyState icon={CalendarDays} title="Trends appear after two cycles">
                Keep logging period start dates and your cycle-length chart will appear here.
              </EmptyState>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Symptoms by phase" description="Most-logged symptoms in each estimated phase" />
              <ul className="grid gap-3 sm:grid-cols-2">
                {byPhase.map((p) => (
                  <li key={p.phase} className="rounded-2xl bg-surface-2 p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: PHASE_INFO[p.phase].color }} />
                      {PHASE_INFO[p.phase].label.replace(" (estimated)", "")}
                    </p>
                    {p.top.length ? (
                      <ul className="mt-2 space-y-1 text-sm text-ink-muted">
                        {p.top.map(([s, n]) => (
                          <li key={s} className="flex justify-between">
                            <span>{s}</span>
                            <span className="tabular-nums">{plural(n, "day")}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-ink-subtle">Nothing logged</p>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-ink-subtle">These are counts of what you logged. They describe patterns, not causes.</p>
            </Card>
            <Card tone="sunken">
              <CardHeader title="Cycle insights" />
              {insights.length ? (
                <ul className="space-y-4">
                  {insights.map((i) => (
                    <li key={i.id}>
                      <p className="font-medium text-ink">{i.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{i.text}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-ink-muted">Insights will appear as you log more.</p>
              )}
              <div className="mt-6 border-t border-line pt-4">
                <p className="text-sm text-ink-muted">
                  Talk to a healthcare professional if your cycles are regularly shorter than 21 or longer than 35 days, change suddenly, or if periods are very heavy or painful.
                </p>
                <EstimateNote className="mt-3" />
              </div>
            </Card>
          </div>
        </div>
      )}
      <LogPeriodDialog open={periodOpen} onClose={() => setPeriodOpen(false)} period={editing} />
    </div>
  );
}

