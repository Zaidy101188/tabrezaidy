"use client";

import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { ChipGroup, Slider, Stat } from "@/components/ui/controls";
import { Badge, Notice } from "@/components/ui/feedback";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { ChartFrame, Bars, TrendLines } from "@/components/insights/charts";
import { ArticleCard } from "@/components/library/article-card";
import { MENOPAUSE_SYMPTOMS, MENOPAUSE_TRIGGERS, moodScore } from "@/lib/constants";
import { RANGE_DAYS, RANGE_LABEL, type RangeKey } from "@/lib/insights";
import { ARTICLES } from "@/data/library";
import { average, fmtDay, plural, relativeDay, round, shiftDay, todayKey, uid } from "@/lib/utils";

const TOPICS = ["Perimenopause", "Menopause", "Hormonal changes", "Sleep", "Exercise", "Nutrition", "Bone health", "Mental wellbeing", "Healthcare conversations"];

export default function MenopausePage() {
  const { state, update, remove } = useWellness();
  const toast = useToast();
  const [range, setRange] = useState<RangeKey>("month");
  const [date, setDate] = useState(todayKey());
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [intensity, setIntensity] = useState<number | undefined>(3);
  const [frequency, setFrequency] = useState("1");
  const [duration, setDuration] = useState("");
  const [triggers, setTriggers] = useState<string[]>([]);
  const [note, setNote] = useState("");

  const days = RANGE_DAYS[range];
  const from = shiftDay(todayKey(), -(days - 1));
  const logs = useMemo(() => state.menopauseLogs.filter((l) => l.date >= from), [state.menopauseLogs, from]);
  const stage = state.profile.menopause?.stage;

  const freq = useMemo(() => {
    const m = new Map<string, Set<string>>();
    logs.forEach((l) => m.set(l.symptom, (m.get(l.symptom) ?? new Set()).add(l.date)));
    return [...m.entries()].map(([label, s]) => ({ label, days: s.size })).sort((a, b) => b.days - a.days);
  }, [logs]);

  const trig = useMemo(() => {
    const m = new Map<string, number>();
    logs.forEach((l) => l.trigger && l.trigger !== "Not sure" && m.set(l.trigger, (m.get(l.trigger) ?? 0) + 1));
    return [...m.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
  }, [logs]);

  const bucket = range === "quarter" ? 7 : 1;
  const trend = useMemo(() => {
    const avg1 = (xs: number[]) => {
      const a = average(xs);
      return a === undefined ? undefined : round(a, 1);
    };
    const out = [];
    for (let b = Math.ceil(days / bucket) - 1; b >= 0; b--) {
      const end = shiftDay(todayKey(), -b * bucket);
      const start = shiftDay(end, -(bucket - 1));
      const inB = (d: string) => d >= start && d <= end;
      const ci = state.checkIns.filter((c) => inB(c.date));
      out.push({
        label: bucket > 1 ? `w/c ${fmtDay(start)}` : fmtDay(start, days > 7 ? "d MMM" : "EEE"),
        severity: avg1(state.menopauseLogs.filter((l) => inB(l.date)).map((l) => l.intensity)),
        sleep: avg1(ci.map((c) => c.sleepHours!).filter((x) => x !== undefined)),
        mood: avg1(ci.map((c) => moodScore(c.mood)!).filter(Boolean)),
      });
    }
    return out;
  }, [state.menopauseLogs, state.checkIns, days, bucket]);

  const symptomDays = new Set(logs.map((l) => l.date)).size;
  const avgInt = average(logs.map((l) => l.intensity));
  const hf = logs.filter((l) => l.symptom === "Hot flashes").reduce((n, l) => n + (l.frequency ?? 1), 0);
  const bleedingLogged = state.menopauseLogs.some((l) => l.symptom === "Irregular bleeding" && l.date >= shiftDay(todayKey(), -90));
  const recent = [...state.menopauseLogs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);

  const save = () => {
    if (!symptoms.length) return toast("Choose at least one symptom", { tone: "warning" });
    update((s) => ({
      ...s,
      menopauseLogs: [
        ...s.menopauseLogs,
        ...symptoms.map((sym) => ({ id: uid("mlog"), date, symptom: sym, intensity: intensity ?? 3, frequency: frequency ? Number(frequency) : undefined, durationMinutes: duration ? Number(duration) : undefined, trigger: triggers[0], note: note || undefined })),
      ],
    }));
    toast(`Logged ${plural(symptoms.length, "symptom")}`);
    setSymptoms([]);
    setTriggers([]);
    setNote("");
    setDuration("");
  };

  return (
    <div>
      <PageHeader eyebrow={stage === "menopause" || stage === "postmenopause" ? "Menopause" : "Perimenopause"} title="Symptoms & patterns" description="Track what you're experiencing so you can understand it — and describe it clearly to a clinician." />
      {!state.journeys.includes("menopause") && (
        <Notice tone="info" className="mb-6" title="Menopause isn't in your current journey" action={<ButtonLink href="/app/settings#journey" size="sm" variant="secondary">Change journey</ButtonLink>}>
          You can still log and explore here.
        </Notice>
      )}
      {(bleedingLogged || stage === "postmenopause" || stage === "menopause") && (
        <Notice tone="caution" className="mb-6" title="Bleeding after menopause should always be checked">
          If you have any vaginal bleeding after 12 months without a period — even light or once — please contact a healthcare professional. Unusual or concerning symptoms deserve a professional assessment.
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <Card tone="sage" className="grain">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge tone="sage">{RANGE_LABEL[range]}</Badge>
              <Tabs label="Time range" value={range} onChange={setRange} tabs={[{ id: "week", label: "Week" }, { id: "month", label: "Month" }, { id: "quarter", label: "Quarter" }]} />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
              <Stat label="Days with symptoms" value={symptomDays} sub={`of ${days}`} />
              <Stat label="Avg. intensity" value={avgInt ? round(avgInt, 1) : "—"} sub="out of 5" />
              <Stat label="Hot flashes" value={hf} sub="episodes logged" />
              <Stat label="Most frequent" value={<span className="text-xl">{freq[0]?.label ?? "—"}</span>} sub={freq[0] ? plural(freq[0].days, "day") : undefined} />
            </div>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <ChartFrame title="Symptom frequency" description="Days each symptom was logged" summary={freq.map((f) => `${f.label}: ${f.days} days`).join(", ") || "No symptoms logged"} series={[{ key: "days", label: "Days", color: "var(--sage-ink)" }]} data={freq}>
              <Bars data={freq.slice(0, 7)} series={[{ key: "days", label: "Days", color: "var(--sage-ink)" }]} layout="vertical" height={Math.max(160, freq.slice(0, 7).length * 34)} />
            </ChartFrame>
            <ChartFrame title="Possible triggers" description="What you noted alongside symptoms" summary={trig.map((t) => `${t.label}: ${t.count}`).join(", ") || "No triggers noted"} series={[{ key: "count", label: "Times noted", color: "var(--sand-ink)" }]} data={trig}>
              {trig.length ? <Bars data={trig.slice(0, 6)} series={[{ key: "count", label: "Times noted", color: "var(--sand-ink)" }]} layout="vertical" height={Math.max(160, trig.slice(0, 6).length * 34)} /> : <p className="py-10 text-center text-sm text-ink-muted">No triggers noted yet.</p>}
            </ChartFrame>
          </div>
          <p className="-mt-3 text-xs text-ink-subtle">Triggers are things you noticed at the same time. They show possible associations, not proven causes.</p>

          <ChartFrame
            title="Severity, sleep and mood"
            description={range === "quarter" ? "Weekly averages" : "Daily averages"}
            summary="Average symptom intensity, sleep hours and mood over the selected range."
            series={[
              { key: "severity", label: "Symptom intensity (1–5)", color: "var(--sage-ink)" },
              { key: "mood", label: "Mood (1–5)", color: "var(--lavender-ink)", dash: "6 4" },
              { key: "sleep", label: "Sleep (hours)", color: "var(--sand-ink)", dash: "2 4" },
            ]}
            data={trend}
          >
            <TrendLines
              data={trend}
              series={[
                { key: "severity", label: "Intensity", color: "var(--sage-ink)" },
                { key: "mood", label: "Mood", color: "var(--lavender-ink)", dash: "6 4" },
                { key: "sleep", label: "Sleep", color: "var(--sand-ink)", dash: "2 4" },
              ]}
              domain={[0, 10]}
            />
          </ChartFrame>
        </div>

        <div className="space-y-6">
          <Card id="log" className="scroll-mt-24">
            <CardHeader title="Log symptoms" description="Choose one or more" />
            <div className="space-y-5">
              <Field label="Date">{(p) => <Input type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} {...p} />}</Field>
              <ChipGroup label="Symptoms" hideLegend options={MENOPAUSE_SYMPTOMS} value={symptoms} onChange={setSymptoms} allowCustom />
              <Slider label="Intensity" value={intensity} onChange={setIntensity} lowLabel="Mild" highLabel="Severe" valueText={(v) => `${v} / 5`} color="var(--sage-ink)" />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Times today" optional>
                  {(p) => <Input type="number" min={1} inputMode="numeric" value={frequency} onChange={(e) => setFrequency(e.target.value)} {...p} />}
                </Field>
                <Field label="Duration (min)" optional>
                  {(p) => <Input type="number" min={0} inputMode="numeric" value={duration} onChange={(e) => setDuration(e.target.value)} {...p} />}
                </Field>
              </div>
              <ChipGroup label="Possible trigger (optional)" options={MENOPAUSE_TRIGGERS} value={triggers} onChange={(v) => setTriggers(v.slice(-1))} />
              <Field label="Note" optional>
                {(p) => <Textarea value={note} onChange={(e) => setNote(e.target.value)} {...p} />}
              </Field>
              <Button className="w-full" onClick={save}>
                Save
              </Button>
            </div>
          </Card>
          <Card tone="sunken">
            <CardHeader title="Recent entries" />
            <ul className="space-y-1">
              {recent.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-surface">
                  <span>
                    <span className="font-medium text-ink">{l.symptom}</span>
                    <span className="text-ink-muted">
                      {" "}
                      · {l.intensity}/5 · {relativeDay(l.date)}
                      {l.trigger ? ` · ${l.trigger}` : ""}
                    </span>
                  </span>
                  <button aria-label={`Delete ${l.symptom} entry`} onClick={() => remove("menopauseLogs", l.id)} className="rounded-full p-1.5 text-ink-subtle hover:text-error">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
              {!recent.length && <li className="text-sm text-ink-muted">Nothing logged yet.</li>}
            </ul>
          </Card>
        </div>
      </div>

      <section className="mt-10" aria-labelledby="learn">
        <h2 id="learn" className="font-serif text-3xl text-ink">
          Learn at your pace
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Topics">
          {TOPICS.map((t) => (
            <li key={t}>
              <Badge tone="neutral" className="px-3 py-1 text-sm">
                {t}
              </Badge>
            </li>
          ))}
        </ul>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ARTICLES.filter((a) => ["Perimenopause", "Menopause", "Sleep", "Exercise"].includes(a.category))
            .slice(0, 4)
            .map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
        </div>
        <p className="mt-4 text-xs text-ink-subtle">We only share information grounded in current evidence. Treatments should be discussed with a qualified clinician who knows your history.</p>
      </section>
    </div>
  );
}
