"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChartNoAxesCombined, Download, Lightbulb, Repeat, TrendingUp, Eye } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Stat } from "@/components/ui/controls";
import { EmptyState, Notice } from "@/components/ui/feedback";
import { ChartFrame, Bars, TrendLines } from "@/components/insights/charts";
import { buildInsights, inRange, RANGE_DAYS, RANGE_LABEL, series, symptomCounts, weekly, type RangeKey, type Insight } from "@/lib/insights";
import { summarizeCycle } from "@/lib/cycle";
import { exportCheckInsCSV } from "@/services/export";
import { moodScore } from "@/lib/constants";
import { average, cn, fmtDay, round } from "@/lib/utils";

const ICON: Record<Insight["kind"], typeof Lightbulb> = { pattern: Lightbulb, trend: TrendingUp, consistency: Repeat, cycle: ChartNoAxesCombined, review: Eye };
const TINT: Record<Insight["kind"], string> = { pattern: "bg-tint-lavender text-lavender-ink", trend: "bg-tint-sage text-sage-ink", consistency: "bg-tint-sand text-sand-ink", cycle: "bg-tint-blush text-rose-ink", review: "bg-caution-bg text-caution" };

export default function InsightsPage() {
  const { state } = useWellness();
  const [range, setRange] = useState<RangeKey>("month");
  const days = RANGE_DAYS[range];
  const ci = useMemo(() => inRange(state.checkIns, days), [state.checkIns, days]);
  const raw = useMemo(() => series(state.checkIns, days), [state.checkIns, days]);
  const pts = range === "quarter" ? weekly(raw) : raw;
  const insights = useMemo(() => buildInsights(state, range), [state, range]);
  const symptoms = symptomCounts(ci);
  const t = state.tracking;

  const avgMood = average(ci.map((c) => moodScore(c.mood)!).filter(Boolean));
  const avgSleep = average(ci.map((c) => c.sleepHours!).filter((x) => x !== undefined));
  const avgEnergy = average(ci.map((c) => c.energy!).filter((x) => x !== undefined));
  const exerciseTotal = ci.reduce((n, c) => n + (c.exerciseMinutes ?? 0), 0);

  const cycle = state.journeys.some((j) => ["cycle", "fertility", "ttc"].includes(j)) ? summarizeCycle(state.periods, state.profile) : undefined;
  const cycleData = cycle?.cycles.filter((c) => c.length).slice(-8).map((c) => ({ label: fmtDay(c.start, "MMM"), length: c.length })) ?? [];

  if (!state.checkIns.length) {
    return (
      <div>
        <PageHeader eyebrow="Insights" title="Your patterns" />
        <EmptyState icon={ChartNoAxesCombined} title="Insights grow with your check-ins" action={<Link href="/app/check-in" className="font-semibold text-primary underline">Do a check-in</Link>}>
          After a few days of check-ins, you&apos;ll see trends in mood, energy, sleep and symptoms here.
        </EmptyState>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Insights"
        title="Your patterns"
        description="Plain-language observations from what you've logged. They describe — they don't diagnose."
        actions={
          <Button variant="secondary" icon={<Download aria-hidden className="h-4 w-4" />} onClick={() => exportCheckInsCSV(state)}>
            Export CSV
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Tabs label="Time range" value={range} onChange={setRange} tabs={[{ id: "week", label: "Weekly" }, { id: "month", label: "Monthly" }, { id: "quarter", label: "Quarterly" }]} />
        <p className="text-sm text-ink-muted">{RANGE_LABEL[range]}</p>
      </div>

      <Card className="mb-6">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <Stat label="Check-ins" value={`${ci.length}/${days}`} sub="days logged" />
          <Stat label="Average mood" value={avgMood ? round(avgMood, 1) : "—"} sub="out of 5" />
          <Stat label="Average sleep" value={avgSleep ? `${round(avgSleep, 1)}h` : "—"} sub="per night" />
          {t.includes("exercise") ? <Stat label="Movement" value={exerciseTotal} sub="minutes total" /> : <Stat label="Average energy" value={avgEnergy ? round(avgEnergy, 1) : "—"} sub="out of 5" />}
        </div>
      </Card>

      <section aria-labelledby="obs" className="mb-8">
        <h2 id="obs" className="mb-3 font-serif text-2xl text-ink">
          What we noticed
        </h2>
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {insights.map((i) => {
            const Icon = ICON[i.kind];
            return (
              <li key={i.id} className="flex gap-4 rounded-card border border-line/70 bg-surface p-5 shadow-soft">
                <span className={cn("inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", TINT[i.kind])}>
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-ink">{i.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{i.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartFrame
          title="Mood & energy"
          description="1 = lowest, 5 = highest"
          summary={`Average mood ${avgMood ? round(avgMood, 1) : "not logged"} and average energy ${avgEnergy ? round(avgEnergy, 1) : "not logged"} out of 5 in the ${RANGE_LABEL[range].toLowerCase()}.`}
          series={[
            { key: "mood", label: "Mood", color: "var(--lavender-ink)" },
            { key: "energy", label: "Energy", color: "var(--sand-ink)", dash: "6 4" },
          ]}
          data={pts as unknown as Record<string, unknown>[]}
        >
          <TrendLines
            data={pts as unknown as Record<string, unknown>[]}
            series={[
              { key: "mood", label: "Mood", color: "var(--lavender-ink)" },
              { key: "energy", label: "Energy", color: "var(--sand-ink)", dash: "6 4" },
            ]}
            ticks={[1, 2, 3, 4, 5]}
          />
        </ChartFrame>

        <ChartFrame
          title="Sleep"
          description="Hours per night"
          summary={`Average sleep ${avgSleep ? round(avgSleep, 1) : "not logged"} hours.`}
          series={[{ key: "sleepHours", label: "Hours slept", color: "var(--sage-ink)", format: (v) => `${v}h` }]}
          data={pts as unknown as Record<string, unknown>[]}
        >
          <Bars data={pts as unknown as Record<string, unknown>[]} series={[{ key: "sleepHours", label: "Hours slept", color: "var(--sage)" }]} domain={[0, 10]} />
        </ChartFrame>

        <ChartFrame title="Stress" description="1 = calm, 5 = very high" summary="Stress level over time." series={[{ key: "stress", label: "Stress", color: "var(--rose-ink)" }]} data={pts as unknown as Record<string, unknown>[]}>
          <TrendLines data={pts as unknown as Record<string, unknown>[]} series={[{ key: "stress", label: "Stress", color: "var(--rose-ink)" }]} area ticks={[1, 2, 3, 4, 5]} />
        </ChartFrame>

        <ChartFrame title="Symptoms" description="Days each symptom was logged" summary={symptoms.map((s) => `${s.name}: ${s.days} days`).join(", ") || "No symptoms logged"} series={[{ key: "days", label: "Days", color: "var(--sage-ink)" }]} data={symptoms.map((s) => ({ label: s.name, days: s.days }))}>
          {symptoms.length ? (
            <Bars data={symptoms.slice(0, 7).map((s) => ({ label: s.name, days: s.days }))} series={[{ key: "days", label: "Days", color: "var(--sage-ink)" }]} layout="vertical" height={Math.max(180, symptoms.slice(0, 7).length * 34)} />
          ) : (
            <p className="py-12 text-center text-sm text-ink-muted">No symptoms logged in this period.</p>
          )}
        </ChartFrame>

        {t.includes("exercise") && (
          <ChartFrame title="Movement" description="Minutes of exercise" summary={`${exerciseTotal} minutes of movement logged.`} series={[{ key: "exercise", label: "Minutes", color: "var(--sage-ink)", format: (v) => `${v} min` }]} data={pts as unknown as Record<string, unknown>[]}>
            <Bars data={pts as unknown as Record<string, unknown>[]} series={[{ key: "exercise", label: "Minutes", color: "var(--sage-ink)" }]} />
          </ChartFrame>
        )}

        <Card>
          <CardHeader title="Wellness consistency" description="Days you checked in — gaps are completely fine" />
          <ol className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5" aria-label={`Checked in on ${ci.length} of ${days} days`}>
            {raw.map((p) => {
              const logged = p.mood !== undefined || p.energy !== undefined || p.sleep !== undefined;
              return (
                <li key={p.date} title={`${fmtDay(p.date, "EEE d MMM")}: ${logged ? "checked in" : "no check-in"}`} className={cn("aspect-square rounded-md", logged ? "bg-sage-ink/75" : "border border-dashed border-line-strong")}>
                  <span className="sr-only">
                    {fmtDay(p.date, "d MMM")}: {logged ? "checked in" : "no check-in"}
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 flex gap-4 text-xs text-ink-muted" aria-hidden>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-sage-ink/75" /> Checked in
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-dashed border-line-strong" /> No check-in
            </span>
          </div>
        </Card>

        {cycleData.length >= 2 && (
          <ChartFrame title="Cycle length" description="Days per cycle" summary={cycleData.map((c) => `${c.label}: ${c.length} days`).join(", ")} series={[{ key: "length", label: "Cycle length", color: "var(--rose-ink)", format: (v) => `${v} days` }]} data={cycleData}>
            <TrendLines data={cycleData} series={[{ key: "length", label: "Cycle length", color: "var(--rose-ink)" }]} domain={[20, 40]} reference={{ y: cycle!.avgCycle, label: `avg ${cycle!.avgCycle}` }} />
          </ChartFrame>
        )}
      </div>

      <Notice tone="info" className="mt-8">
        Insights are generated on your device from your own entries. When two things appear together, it doesn&apos;t mean one caused the other. If a pattern worries you, a healthcare professional can help you look into it.
      </Notice>
    </div>
  );
}
