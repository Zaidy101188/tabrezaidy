"use client";

import Link from "next/link";
import { ArrowRight, BedDouble, Brain, Info, Milk, Smile, Zap } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/feedback";
import { ProgressBar, Stat } from "@/components/ui/controls";
import { ButtonLink } from "@/components/ui/button";
import { CycleRing } from "@/components/cycle/cycle-ring";
import { Sparkline } from "@/components/insights/sparkline";
import { summarizeCycle } from "@/lib/cycle";
import { pregnancyStatus, postpartumWeeks } from "@/lib/pregnancy";
import { weekGuide } from "@/data/pregnancy";
import { PHASE_INFO, moodLabel } from "@/lib/constants";
import { series } from "@/lib/insights";
import { cn, fmtDay, plural, relativeDay, shiftDay, todayKey } from "@/lib/utils";
import { formatDistanceToNowStrict } from "date-fns";

export function EstimateNote({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-1.5 text-xs leading-relaxed text-ink-subtle", className)}>
      <Info aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{children ?? "Estimates are based on your logged dates and can't predict your body with certainty. Not for use as contraception."}</span>
    </p>
  );
}

export function CycleOverview() {
  const { state } = useWellness();
  const c = summarizeCycle(state.periods, state.profile);
  const showFertile = state.journeys.includes("fertility") || state.journeys.includes("ttc");

  if (!c.hasData) {
    return (
      <Card tone="blush" className="flex flex-col items-start gap-3">
        <Badge tone="blush">Cycle</Badge>
        <h2 className="font-serif text-2xl text-ink">Start your cycle picture</h2>
        <p className="text-ink-muted">Log the first day of your last period and Wren will start estimating your phases.</p>
        <ButtonLink href="/app/cycle" size="sm">
          Go to cycle
        </ButtonLink>
      </Card>
    );
  }

  return (
    <Card tone="default" className="grain overflow-hidden">
      <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
        <div className="mx-auto">
          <CycleRing length={c.avgCycle} period={c.avgPeriod} day={c.cycleDay} current={c.phase} showFertile={showFertile} size={220} compact />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blush">Cycle</Badge>
            {c.phase && (
              <Badge tone="neutral" icon={<span aria-hidden className="h-2 w-2 rounded-full" style={{ background: PHASE_INFO[c.phase].color }} />}>
                {PHASE_INFO[c.phase].label}
              </Badge>
            )}
          </div>
          <h2 className="mt-3 font-serif text-[1.85rem] leading-tight text-ink">
            {c.lateBy ? `Your period may be running ${plural(c.lateBy, "day")} later than usual` : c.daysUntilNext === 0 ? "Your period may start around today" : `Next period estimated in ${plural(c.daysUntilNext!, "day")}`}
          </h2>
          <p className="mt-2 text-[0.9375rem] text-ink-muted">{c.phase && PHASE_INFO[c.phase].blurb}</p>
          <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-ink-muted">Next period (est.)</dt>
              <dd className="mt-0.5 font-semibold text-ink">{fmtDay(c.nextPeriod!, "EEE d MMM")}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Average cycle</dt>
              <dd className="mt-0.5 font-semibold text-ink">{c.avgCycle} days</dd>
            </div>
            {showFertile && (
              <div>
                <dt className="text-xs text-ink-muted">Fertile window (est.)</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {fmtDay(c.fertileStart!)} – {fmtDay(c.fertileEnd!)}
                </dd>
              </div>
            )}
          </dl>
          {c.lateBy && c.lateBy >= 7 && (
            <p className="mt-4 rounded-xl bg-info-bg px-3 py-2 text-sm text-info">Cycles can vary for lots of reasons, including stress, illness or travel. If you might be pregnant, or this keeps happening, consider speaking to a healthcare professional.</p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/app/cycle" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
              Cycle details <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
            <Link href="/app/calendar" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
              Calendar <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
          <EstimateNote className="mt-4" />
        </div>
      </div>
    </Card>
  );
}

export function PregnancyOverview() {
  const { state } = useWellness();
  const p = pregnancyStatus(state.profile);
  if (!p) {
    return (
      <Card tone="sand" className="flex flex-col items-start gap-3">
        <Badge tone="sand">Pregnancy</Badge>
        <h2 className="font-serif text-2xl text-ink">Add your due date</h2>
        <p className="text-ink-muted">Enter your estimated due date or the first day of your last period to see your week-by-week guide. It&apos;s optional.</p>
        <ButtonLink href="/app/pregnancy" size="sm">
          Set up pregnancy
        </ButtonLink>
      </Card>
    );
  }
  const g = weekGuide(p.week);
  return (
    <Card tone="sand" className="grain overflow-hidden">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="sand">Pregnancy</Badge>
        <Badge tone="neutral">Trimester {p.trimester}</Badge>
      </div>
      <div className="mt-4 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="text-sm text-ink-muted">You&apos;re</p>
          <h2 className="font-serif text-5xl leading-none text-ink sm:text-6xl">
            {p.week} weeks{p.day ? <span className="text-3xl text-ink-muted sm:text-4xl">, {plural(p.day, "day")}</span> : null}
          </h2>
          <p className="mt-3 max-w-lg text-[0.9375rem] text-ink-muted">{g.development[0]}</p>
        </div>
        <dl className="flex gap-6 md:text-right">
          <div>
            <dt className="text-xs text-ink-muted">Due date (est.)</dt>
            <dd className="mt-0.5 font-semibold text-ink">{fmtDay(p.dueDate, "d MMM yyyy")}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">To go</dt>
            <dd className="mt-0.5 font-semibold text-ink">{plural(p.daysToGo, "day")}</dd>
          </div>
        </dl>
      </div>
      <div className="mt-6">
        <ProgressBar value={p.progress} label="Pregnancy progress" color="var(--sand-ink)" />
        <div className="mt-2 flex justify-between text-xs text-ink-subtle" aria-hidden>
          <span>Week 0</span>
          <span>13</span>
          <span>27</span>
          <span>40</span>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/app/pregnancy" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          This week&apos;s guide <ArrowRight aria-hidden className="h-4 w-4" />
        </Link>
        <EstimateNote>Due dates are estimates — most babies arrive in the weeks around them.</EstimateNote>
      </div>
    </Card>
  );
}

export function PostpartumOverview() {
  const { state } = useWellness();
  const pp = postpartumWeeks(state.profile.postpartum?.birthDate);
  const today = todayKey();
  const feedsToday = state.feedings.filter((f) => f.at.slice(0, 10) === today);
  const lastFeed = [...state.feedings].sort((a, b) => b.at.localeCompare(a.at))[0];
  const lastRec = [...state.recovery].sort((a, b) => b.date.localeCompare(a.date))[0];

  return (
    <Card tone="blush" className="grain overflow-hidden">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="blush">Postpartum</Badge>
      </div>
      <h2 className="mt-3 font-serif text-[2rem] leading-tight text-ink">
        {pp ? (
          <>
            {pp.weeks} weeks{pp.dayOfWeek ? `, ${plural(pp.dayOfWeek, "day")}` : ""} since birth
          </>
        ) : (
          "Your recovery, at your pace"
        )}
      </h2>
      <p className="mt-2 max-w-xl text-ink-muted">There&apos;s no schedule to keep up with. Rest, feed, heal — and log only what helps.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-surface/80 p-4">
          <Stat label="Feeds today" value={feedsToday.length} sub={lastFeed ? `Last ${formatDistanceToNowStrict(new Date(lastFeed.at))} ago` : "None logged"} />
        </div>
        <div className="rounded-2xl bg-surface/80 p-4">
          <Stat label="Last sleep logged" value={lastRec?.sleepHours ? `${lastRec.sleepHours}h` : "—"} sub={lastRec ? relativeDay(lastRec.date) : "Not logged"} />
        </div>
        <div className="col-span-2 rounded-2xl bg-surface/80 p-4 sm:col-span-1">
          <Stat label="Recovery check-in" value={lastRec?.date === today ? "Done" : "Open"} sub={lastRec?.date === today ? "Thank you for checking in" : "Takes 30 seconds"} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <ButtonLink href="/app/postpartum#feeding" size="sm" icon={<Milk aria-hidden className="h-4 w-4" />}>
          Log a feed
        </ButtonLink>
        <ButtonLink href="/app/postpartum" size="sm" variant="secondary">
          Recovery dashboard
        </ButtonLink>
      </div>
    </Card>
  );
}

export function MenopauseOverview() {
  const { state } = useWellness();
  const today = todayKey();
  const todays = state.menopauseLogs.filter((l) => l.date === today);
  const days = Array.from({ length: 14 }, (_, i) => shiftDay(today, i - 13));
  const counts = days.map((d) => state.menopauseLogs.filter((l) => l.date === d).length);
  const max = Math.max(3, ...counts);
  const week = state.menopauseLogs.filter((l) => l.date > shiftDay(today, -7));
  const top = Object.entries(week.reduce<Record<string, number>>((a, l) => ((a[l.symptom] = (a[l.symptom] ?? 0) + 1), a), {})).sort((a, b) => b[1] - a[1])[0];

  return (
    <Card tone="sage" className="grain overflow-hidden">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="sage">{state.profile.menopause?.stage === "menopause" ? "Menopause" : "Perimenopause"}</Badge>
      </div>
      <div className="mt-3 grid gap-6 md:grid-cols-[1fr_260px] md:items-end">
        <div>
          <h2 className="font-serif text-[2rem] leading-tight text-ink">{todays.length ? `${plural(todays.length, "symptom")} logged today` : "How has today been?"}</h2>
          <p className="mt-2 text-ink-muted">{top ? `${top[0]} has been your most-logged symptom this week.` : "Log symptoms as they come up — a quick tap is enough."}</p>
          {todays.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {todays.map((t) => (
                <li key={t.id}>
                  <Badge tone="neutral">
                    {t.symptom} · {t.intensity}/5
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
        <figure>
          <div className="flex h-20 items-end gap-1" role="img" aria-label={`Symptoms logged per day over the last 14 days: ${counts.join(", ")}`}>
            {counts.map((n, i) => (
              <div key={i} className="flex-1 rounded-t-md bg-sage-ink/80" style={{ height: `${Math.max(4, (n / max) * 100)}%`, opacity: n ? 1 : 0.25 }} />
            ))}
          </div>
          <figcaption className="mt-1.5 text-xs text-ink-subtle">Symptoms logged per day · last 14 days</figcaption>
        </figure>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <ButtonLink href="/app/menopause#log" size="sm">
          Log a symptom
        </ButtonLink>
        <ButtonLink href="/app/menopause" size="sm" variant="secondary">
          Symptom trends
        </ButtonLink>
      </div>
    </Card>
  );
}

export function WellnessOverview() {
  const { state } = useWellness();
  const pts = series(state.checkIns, 7);
  const latest = [...state.checkIns].sort((a, b) => b.date.localeCompare(a.date))[0];
  const tiles = [
    { label: "Mood", icon: Smile, value: latest?.mood ? moodLabel(latest.mood) : "—", values: pts.map((p) => p.mood), color: "var(--lavender-ink)", tint: "bg-tint-lavender" },
    { label: "Energy", icon: Zap, value: latest?.energy ? `${latest.energy}/5` : "—", values: pts.map((p) => p.energy), color: "var(--sand-ink)", tint: "bg-tint-sand" },
    { label: "Sleep", icon: BedDouble, value: latest?.sleepHours ? `${latest.sleepHours}h` : "—", values: pts.map((p) => p.sleep), color: "var(--sage-ink)", tint: "bg-tint-sage" },
    { label: "Stress", icon: Brain, value: latest?.stress ? `${latest.stress}/5` : "—", values: pts.map((p) => p.stress), color: "var(--rose-ink)", tint: "bg-tint-blush" },
  ];
  return (
    <Card>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-[1.0625rem] font-semibold text-ink">Your week at a glance</h2>
          <p className="text-sm text-ink-muted">{latest ? `Latest check-in: ${relativeDay(latest.date).toLowerCase()}` : "No check-ins yet"}</p>
        </div>
        <Link href="/app/insights" className="text-sm font-semibold text-primary hover:underline">
          Insights
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.label} className={cn("rounded-2xl p-4", t.tint)}>
            <p className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <t.icon aria-hidden className="h-3.5 w-3.5" /> {t.label}
            </p>
            <p className="mt-1 text-xl font-semibold text-ink">{t.value}</p>
            <Sparkline values={t.values} color={t.color} className="mt-2" label={`${t.label} over the last 7 days`} />
          </li>
        ))}
      </ul>
    </Card>
  );
}

