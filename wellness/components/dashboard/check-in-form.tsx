"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BedDouble, Brain, CheckCircle2, Dumbbell, GlassWater, Minus, Pencil, Plus, Timer, Zap, Activity } from "lucide-react";
import type { CheckIn, Mood } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { ChipGroup, MoodFace, MoodSelector, Slider } from "@/components/ui/controls";
import { useSymptomOptions } from "./log-symptoms";
import { moodLabel } from "@/lib/constants";
import { cn, fmtDay, todayKey, uid } from "@/lib/utils";

const ENERGY = ["Drained", "Low", "Steady", "Good", "Energised"];
const SLEEP = ["Very poor", "Poor", "Okay", "Good", "Restful"];
const STRESS = ["Calm", "Mild", "Moderate", "High", "Very high"];

function Stepper({ label, value, onChange, unit, icon, step = 1, max = 20 }: { label: string; value: number; onChange: (n: number) => void; unit: string; icon: React.ReactNode; step?: number; max?: number }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
      <span className="flex items-center gap-2 text-[0.9375rem] font-medium text-ink">
        {icon}
        {label}
      </span>
      <span className="flex items-center gap-2">
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(0, value - step))} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink shadow-soft disabled:opacity-40" disabled={value <= 0}>
          <Minus className="h-4 w-4" />
        </button>
        <span className="min-w-16 text-center text-sm font-semibold text-ink tabular-nums" aria-live="polite">
          {value} {unit}
        </span>
        <button type="button" aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(max, value + step))} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink shadow-soft">
          <Plus className="h-4 w-4" />
        </button>
      </span>
    </div>
  );
}

export function CheckInForm({ compact, onDone }: { compact?: boolean; onDone?: () => void }) {
  const { state, upsert } = useWellness();
  const toast = useToast();
  const symptomOptions = useSymptomOptions();
  const t = state.tracking;
  const [date, setDate] = useState(todayKey());
  const existing = useMemo(() => state.checkIns.find((c) => c.date === date), [state.checkIns, date]);
  const [editing, setEditing] = useState(!existing);

  const [mood, setMood] = useState<Mood | undefined>();
  const [energy, setEnergy] = useState<number | undefined>();
  const [sleepQuality, setSleepQuality] = useState<number | undefined>();
  const [sleepHours, setSleepHours] = useState<number | undefined>();
  const [stress, setStress] = useState<number | undefined>();
  const [pain, setPain] = useState<number | undefined>();
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [exercise, setExercise] = useState(0);
  const [water, setWater] = useState(0);
  const [note, setNote] = useState("");

  useEffect(() => {
    setMood(existing?.mood);
    setEnergy(existing?.energy);
    setSleepQuality(existing?.sleepQuality);
    setSleepHours(existing?.sleepHours);
    setStress(existing?.stress);
    setPain(existing?.pain);
    setSymptoms(existing?.symptoms ?? []);
    setExercise(existing?.exerciseMinutes ?? 0);
    setWater(existing?.waterGlasses ?? 0);
    setNote(existing?.note ?? "");
    setEditing(!existing);
  }, [existing]);

  const save = () => {
    const ci: CheckIn = {
      id: existing?.id ?? uid("ci"),
      date,
      mood,
      energy,
      sleepQuality,
      sleepHours,
      stress,
      pain,
      symptoms,
      exerciseMinutes: t.includes("exercise") ? exercise : existing?.exerciseMinutes,
      waterGlasses: t.includes("water") ? water : existing?.waterGlasses,
      note: note || undefined,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    upsert("checkIns", ci);
    toast(existing ? "Check-in updated" : "Checked in — thank you for taking a moment");
    setEditing(false);
    onDone?.();
  };

  if (!editing && existing) {
    return (
      <div>
        <div className="flex items-start gap-4">
          {existing.mood ? <MoodFace mood={existing.mood} size={52} /> : <CheckCircle2 aria-hidden className="h-12 w-12 text-sage-ink" />}
          <div className="flex-1">
            <p className="font-semibold text-ink">{date === todayKey() ? "You've checked in today" : `Checked in for ${fmtDay(date, "EEE d MMM")}`}</p>
            <p className="mt-0.5 text-sm text-ink-muted">
              {[existing.mood && `Feeling ${moodLabel(existing.mood).toLowerCase()}`, existing.energy && `energy ${ENERGY[existing.energy - 1].toLowerCase()}`, existing.sleepHours && `${existing.sleepHours}h sleep`, existing.symptoms.length ? `${existing.symptoms.length} symptom${existing.symptoms.length > 1 ? "s" : ""}` : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => setEditing(true)} icon={<Pencil aria-hidden className="h-3.5 w-3.5" />}>
            Edit
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-6"
    >
      {!compact && (
        <Field label="Date">{(p) => <Input type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value || todayKey())} className="sm:max-w-52" {...p} />}</Field>
      )}
      {t.includes("mood") && <MoodSelector value={mood} onChange={setMood} />}
      <div className={cn("grid gap-x-8 gap-y-4", !compact && "md:grid-cols-2")}>
        {t.includes("energy") && <Slider label="Energy" icon={<Zap aria-hidden className="h-4 w-4 text-sand-ink" />} value={energy} onChange={setEnergy} lowLabel="Drained" highLabel="Energised" valueText={(v) => ENERGY[v - 1]} color="var(--sand-ink)" />}
        {t.includes("sleep") && <Slider label="Sleep quality" icon={<BedDouble aria-hidden className="h-4 w-4 text-sage-ink" />} value={sleepQuality} onChange={setSleepQuality} lowLabel="Very poor" highLabel="Restful" valueText={(v) => SLEEP[v - 1]} color="var(--sage-ink)" />}
        {t.includes("stress") && <Slider label="Stress" icon={<Brain aria-hidden className="h-4 w-4 text-lavender-ink" />} value={stress} onChange={setStress} lowLabel="Calm" highLabel="Very high" valueText={(v) => STRESS[v - 1]} color="var(--lavender-ink)" />}
        {!compact && t.includes("sleep") && (
          <Slider label="Hours slept" min={0} max={12} step={0.5} value={sleepHours} onChange={setSleepHours} valueText={(v) => `${v} hours`} lowLabel="0" highLabel="12" color="var(--sage-ink)" />
        )}
        {!compact && t.includes("pain") && <Slider label="Pain" icon={<Activity aria-hidden className="h-4 w-4 text-rose-ink" />} min={0} max={10} value={pain} onChange={setPain} lowLabel="None" highLabel="Worst" valueText={(v) => `${v} / 10`} color="var(--rose)" />}
      </div>
      {!compact && t.includes("symptoms") && <ChipGroup label="Physical symptoms" options={symptomOptions} value={symptoms} onChange={setSymptoms} allowCustom />}
      {!compact && (t.includes("exercise") || t.includes("water")) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {t.includes("exercise") && <Stepper label="Movement" value={exercise} onChange={setExercise} unit="min" step={5} max={300} icon={<Dumbbell aria-hidden className="h-4 w-4 text-sage-ink" />} />}
          {t.includes("water") && <Stepper label="Water" value={water} onChange={setWater} unit="glasses" icon={<GlassWater aria-hidden className="h-4 w-4 text-info" />} />}
        </div>
      )}
      {!compact && (
        <Field label="Anything else?" optional>
          {(p) => <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="A word or two is plenty" {...p} />}
        </Field>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-xs text-ink-subtle">
          <Timer aria-hidden className="h-3.5 w-3.5" /> {compact ? "About 20 seconds. Everything is optional." : "Under a minute. Skip anything you like."}
        </p>
        <div className="flex gap-2">
          {compact && (
            <Link href="/app/check-in" className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-primary hover:bg-surface-2">
              More detail
            </Link>
          )}
          {existing && (
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          )}
          <Button type="submit">{existing ? "Update" : "Save check-in"}</Button>
        </div>
      </div>
    </form>
  );
}
