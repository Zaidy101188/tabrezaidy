"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { startOfMonth } from "date-fns";
import { Plus, Sprout, Stethoscope, Thermometer } from "lucide-react";
import type { FertilityLog, MucusType } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Segmented, Switch, Textarea } from "@/components/ui/field";
import { Badge, EmptyState, Notice } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { MonthCalendar, CalendarLegend } from "@/components/cycle/month-calendar";
import { DayDetails } from "@/components/cycle/day-details";
import { ChartFrame, TrendLines } from "@/components/insights/charts";
import { ArticleCard } from "@/components/library/article-card";
import { buildMarkers, summarizeCycle } from "@/lib/cycle";
import { MUCUS } from "@/lib/constants";
import { ARTICLES } from "@/data/library";
import { cToF, fToC, fmtDay, round, shiftDay, todayKey, uid, daysBetween } from "@/lib/utils";

function LogFertilityDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, upsert } = useWellness();
  const toast = useToast();
  const unit = state.units.temperature;
  const [date, setDate] = useState(todayKey());
  const existing = state.fertility.find((f) => f.date === date);
  const [bbt, setBbt] = useState("");
  const [mucus, setMucus] = useState<MucusType | undefined>();
  const [test, setTest] = useState<FertilityLog["ovulationTest"]>("not-taken");
  const [intimacy, setIntimacy] = useState(false);
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string>();

  useEffect(() => {
    if (!open) return;
    setErr(undefined);
    setBbt(existing?.bbt ? String(round(unit === "F" ? cToF(existing.bbt) : existing.bbt, 2)) : "");
    setMucus(existing?.mucus);
    setTest(existing?.ovulationTest ?? "not-taken");
    setIntimacy(!!existing?.intimacy);
    setNote(existing?.note ?? "");
  }, [open, existing, unit]);

  const save = () => {
    let c: number | undefined;
    if (bbt) {
      const n = Number(bbt);
      c = unit === "F" ? fToC(n) : n;
      if (!Number.isFinite(c) || c < 34 || c > 39) return setErr(`Enter a temperature between ${unit === "F" ? "93.2 and 102.2 °F" : "34 and 39 °C"}.`);
    }
    upsert("fertility", { id: existing?.id ?? uid("fer"), date, bbt: c ? round(c, 2) : undefined, mucus, ovulationTest: test, intimacy: state.privacy.optionalData.sexualActivity ? intimacy || undefined : existing?.intimacy, note: note || undefined });
    toast("Fertility signs saved");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Log fertility signs"
      description="Log any or all of these. Everything is optional."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date">{(p) => <Input type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} {...p} />}</Field>
          <Field label={`Basal body temperature (°${unit})`} optional error={err} hint="Taken on waking, before getting up">
            {(p) => <Input inputMode="decimal" placeholder={unit === "F" ? "97.6" : "36.45"} value={bbt} onChange={(e) => setBbt(e.target.value)} {...p} />}
          </Field>
        </div>
        <fieldset>
          <legend className="mb-2 text-[0.9375rem] font-medium text-ink">Cervical mucus</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {MUCUS.map((m) => (
              <button key={m.id} type="button" aria-pressed={mucus === m.id} onClick={() => setMucus(mucus === m.id ? undefined : m.id)} className={`rounded-xl border p-3 text-left text-sm transition-colors ${mucus === m.id ? "border-primary bg-primary-soft" : "border-line hover:border-line-strong"}`}>
                <span className="block font-medium text-ink">{m.label}</span>
                <span className="block text-xs text-ink-muted">{m.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <p className="mb-2 text-[0.9375rem] font-medium text-ink">Ovulation test</p>
          <Segmented label="Ovulation test result" value={test} onChange={setTest} options={[{ value: "not-taken", label: "Not taken" }, { value: "negative", label: "Negative" }, { value: "positive", label: "Positive" }]} />
        </div>
        {state.privacy.optionalData.sexualActivity ? (
          <Switch checked={intimacy} onChange={setIntimacy} label="Sex" description="Private. Never shared, never used in notifications." />
        ) : (
          <p className="text-xs text-ink-subtle">
            Sexual activity logging is off. You can turn it on in <Link href="/app/privacy" className="underline">Privacy</Link>.
          </p>
        )}
        <Field label="Note" optional>
          {(p) => <Textarea value={note} onChange={(e) => setNote(e.target.value)} {...p} />}
        </Field>
      </div>
    </Dialog>
  );
}

export default function FertilityPage() {
  const { state } = useWellness();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(todayKey());
  const c = useMemo(() => summarizeCycle(state.periods, state.profile), [state.periods, state.profile]);
  const markers = useMemo(() => buildMarkers(state.periods, c), [state.periods, c]);
  const unit = state.units.temperature;
  const ttc = state.journeys.includes("ttc");
  const active = state.journeys.includes("fertility") || ttc;

  const bbtDots = useMemo(() => new Map(state.fertility.filter((f) => f.bbt).map((f) => [f.date, "var(--lavender-ink)"])), [state.fertility]);

  const chartFrom = c.currentStart ? shiftDay(c.currentStart, -Math.max(c.avgCycle, 28)) : shiftDay(todayKey(), -56);
  const bbtData = state.fertility
    .filter((f) => f.bbt && f.date >= chartFrom)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((f) => ({ label: fmtDay(f.date), bbt: round(unit === "F" ? cToF(f.bbt!) : f.bbt!, 2) }));
  const temps = bbtData.map((d) => d.bbt);
  const domain: [number, number] = temps.length ? [Math.floor((Math.min(...temps) - 0.2) * 10) / 10, Math.ceil((Math.max(...temps) + 0.2) * 10) / 10] : [36, 37];

  const recentMucus = [...state.fertility].filter((f) => f.mucus).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10).reverse();
  const daysToWindow = c.fertileStart ? daysBetween(todayKey(), c.fertileStart) : undefined;
  const inWindow = c.fertileStart && c.fertileEnd && todayKey() >= c.fertileStart && todayKey() <= c.fertileEnd;
  const ttcAppts = state.appointments.filter((a) => a.type === "Fertility" && a.date >= todayKey());

  return (
    <div>
      <PageHeader
        eyebrow={ttc ? "Trying to conceive" : "Fertility awareness"}
        title="Fertility"
        description="Body signs and calendar estimates, side by side. Helpful for awareness — not a way to prevent pregnancy."
        actions={
          <Button icon={<Plus aria-hidden className="h-4 w-4" />} onClick={() => setOpen(true)}>
            Log signs
          </Button>
        }
      />
      {!active && (
        <Notice tone="info" className="mb-6" title="This module is optional" action={<ButtonLink href="/app/settings#journey" size="sm" variant="secondary">Add to my journey</ButtonLink>}>
          Fertility isn&apos;t part of your current journey, so it isn&apos;t shown on your dashboard.
        </Notice>
      )}
      <Notice tone="caution" className="mb-6" title="Estimates only">
        Wren can&apos;t determine when you&apos;re fertile. Calendar estimates and body signs vary between people and cycles, and must not be used as contraception. A clinician or trained educator can advise on fertility awareness methods.
      </Notice>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card tone="lavender" className="lg:col-span-1">
          <Badge tone="lavender">Estimated</Badge>
          {c.hasData ? (
            <>
              <p className="mt-3 font-serif text-3xl leading-tight text-ink">
                {inWindow ? "You may be in your fertile window" : daysToWindow !== undefined && daysToWindow > 0 ? `Fertile window may begin in ${daysToWindow} day${daysToWindow > 1 ? "s" : ""}` : "Your fertile window has likely passed this cycle"}
              </p>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Fertile window</dt>
                  <dd className="font-semibold text-ink">
                    {fmtDay(c.fertileStart!)} – {fmtDay(c.fertileEnd!)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Ovulation (est.)</dt>
                  <dd className="font-semibold text-ink">{fmtDay(c.ovulation!, "EEE d MMM")}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-muted">Next period (est.)</dt>
                  <dd className="font-semibold text-ink">{fmtDay(c.nextPeriod!, "EEE d MMM")}</dd>
                </div>
              </dl>
            </>
          ) : (
            <p className="mt-3 text-ink-muted">Log a period to see estimates.</p>
          )}
        </Card>

        <div className="lg:col-span-2">
          {bbtData.length >= 3 ? (
            <ChartFrame
              title="Basal body temperature"
              description="A sustained rise usually happens after ovulation — it confirms rather than predicts."
              summary={`${bbtData.length} temperature readings from ${bbtData[0].label} to ${bbtData.at(-1)!.label}, ranging ${Math.min(...temps)} to ${Math.max(...temps)} °${unit}.`}
              series={[{ key: "bbt", label: `BBT (°${unit})`, color: "var(--lavender-ink)", format: (v) => `${v} °${unit}` }]}
              data={bbtData}
            >
              <TrendLines data={bbtData} series={[{ key: "bbt", label: "BBT", color: "var(--lavender-ink)" }]} domain={domain} height={230} />
            </ChartFrame>
          ) : (
            <EmptyState icon={Thermometer} title="No temperature readings yet" action={<Button size="sm" onClick={() => setOpen(true)}>Log temperature</Button>}>
              Take your temperature on waking, before getting up, and log it here. Patterns appear after a cycle or two.
            </EmptyState>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <MonthCalendar month={month} onMonthChange={setMonth} markers={markers} checkIns={state.checkIns} selected={selected} onSelect={setSelected} showFertile weekStartsOn={state.units.firstDayOfWeek} extraDots={bbtDots} />
          <div className="mt-6 border-t border-line pt-4">
            <CalendarLegend extra={{ label: "Temperature logged", color: "var(--lavender-ink)" }} />
          </div>
        </Card>
        <div className="space-y-6">
          <Card>
            <DayDetails day={selected} marker={markers.get(selected)} />
          </Card>
          <Card>
            <CardHeader title="Cervical mucus timeline" description="Your last 10 entries" />
            {recentMucus.length ? (
              <ol className="flex items-end gap-1.5" aria-label="Recent cervical mucus entries">
                {recentMucus.map((f) => {
                  const idx = MUCUS.findIndex((m) => m.id === f.mucus);
                  return (
                    <li key={f.id} className="flex flex-1 flex-col items-center gap-1">
                      <span className="sr-only">
                        {fmtDay(f.date)}: {MUCUS[idx].label}
                      </span>
                      <span aria-hidden className="w-full rounded-md bg-sage-ink/70" style={{ height: 10 + idx * 12 }} />
                      <span aria-hidden className="text-[0.625rem] text-ink-subtle">
                        {fmtDay(f.date, "d")}
                      </span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-sm text-ink-muted">No mucus observations yet.</p>
            )}
            <p className="mt-3 text-xs text-ink-subtle">Taller bars = wetter, more slippery mucus, which often appears nearer ovulation.</p>
          </Card>
        </div>
      </div>

      {ttc && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Card tone="sage">
            <CardHeader title="Your trying-to-conceive journey" icon={<Sprout aria-hidden className="h-5 w-5" />} />
            <p className="text-sm leading-relaxed text-ink-muted">
              It&apos;s common for conception to take several months. Consider talking to a clinician after 12 months of trying, or after 6 months if you&apos;re 35 or over — or sooner if your periods are irregular or you have a known condition.
            </p>
            <div className="mt-4 rounded-2xl bg-surface/70 p-4">
              <p className="text-sm font-medium text-ink">Upcoming fertility appointments</p>
              {ttcAppts.length ? (
                <ul className="mt-2 space-y-1 text-sm text-ink-muted">
                  {ttcAppts.map((a) => (
                    <li key={a.id} className="flex items-center gap-2">
                      <Stethoscope aria-hidden className="h-4 w-4" /> {a.title} · {fmtDay(a.date, "EEE d MMM")}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-ink-muted">None scheduled.</p>
              )}
              <Link href="/app/appointments" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
                Manage appointments
              </Link>
            </div>
            <Link href="/app/journal" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
              Write a private note
            </Link>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2">
            {ARTICLES.filter((a) => a.category === "Fertility").map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      )}
      <LogFertilityDialog open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
