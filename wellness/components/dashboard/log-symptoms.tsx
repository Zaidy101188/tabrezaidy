"use client";

import { useEffect, useMemo, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { ChipGroup, Slider } from "@/components/ui/controls";
import { useWellness } from "@/hooks/useWellness";
import { useToast } from "@/components/ui/toast";
import { CYCLE_SYMPTOMS, GENERAL_SYMPTOMS, MENOPAUSE_SYMPTOMS, PREGNANCY_SYMPTOMS } from "@/lib/constants";
import { todayKey, uid } from "@/lib/utils";

export function useSymptomOptions() {
  const { state } = useWellness();
  return useMemo(() => {
    const j = state.journeys;
    const list = [
      ...(j.includes("pregnancy") ? PREGNANCY_SYMPTOMS : []),
      ...(j.includes("menopause") ? MENOPAUSE_SYMPTOMS : []),
      ...(j.some((x) => ["cycle", "fertility", "ttc"].includes(x)) && !j.includes("pregnancy") ? CYCLE_SYMPTOMS : []),
      ...GENERAL_SYMPTOMS,
    ];
    return [...new Set(list)];
  }, [state.journeys]);
}

export function LogSymptomsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, update } = useWellness();
  const toast = useToast();
  const options = useSymptomOptions();
  const [date, setDate] = useState(todayKey());
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [pain, setPain] = useState<number | undefined>();
  const [intensity, setIntensity] = useState<number | undefined>();
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open) return;
    const existing = state.checkIns.find((c) => c.date === todayKey());
    setDate(todayKey());
    setSymptoms(existing?.symptoms ?? []);
    setPain(existing?.pain || undefined);
    setIntensity(undefined);
    setNote("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const menoSelected = symptoms.filter((s) => MENOPAUSE_SYMPTOMS.includes(s));

  const save = () => {
    update((s) => {
      const existing = s.checkIns.find((c) => c.date === date);
      const ci = existing
        ? { ...existing, symptoms, pain: pain ?? existing.pain, note: note ? [existing.note, note].filter(Boolean).join("\n") : existing.note }
        : { id: uid("ci"), date, symptoms, pain, note: note || undefined, createdAt: new Date().toISOString() };
      const checkIns = existing ? s.checkIns.map((c) => (c.id === existing.id ? ci : c)) : [...s.checkIns, ci];
      const meno = s.journeys.includes("menopause")
        ? menoSelected.map((m) => ({ id: uid("mlog"), date, symptom: m, intensity: intensity ?? 3, frequency: 1, note: note || undefined }))
        : [];
      return { ...s, checkIns, menopauseLogs: [...s.menopauseLogs, ...meno] };
    });
    toast(symptoms.length ? `Logged ${symptoms.length} symptom${symptoms.length > 1 ? "s" : ""}` : "Saved");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Log symptoms"
      description="Tap anything you noticed. You can add your own."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <div className="space-y-6">
        <Field label="Date">{(p) => <Input type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} className="sm:max-w-52" {...p} />}</Field>
        <ChipGroup label="Symptoms" options={options} value={symptoms} onChange={setSymptoms} allowCustom />
        <Slider label="Pain" min={0} max={10} value={pain} onChange={setPain} lowLabel="None" highLabel="Worst imaginable" valueText={(v) => `${v} / 10`} color="var(--rose)" />
        {menoSelected.length > 0 && <Slider label="Overall intensity" value={intensity} onChange={setIntensity} lowLabel="Mild" highLabel="Severe" valueText={(v) => `${v} / 5`} color="var(--sage-ink)" />}
        <Field label="Note" optional>
          {(p) => <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="When did it start? What helped?" {...p} />}
        </Field>
      </div>
    </Dialog>
  );
}
