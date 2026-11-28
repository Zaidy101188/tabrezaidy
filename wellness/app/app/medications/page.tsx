"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, Minus, Pencil, Pill, Plus, Power, Trash2, X } from "lucide-react";
import type { Medication, MedicationLog } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, ConfirmDialog } from "@/components/ui/dialog";
import { Field, Input, Select, Switch, Textarea, Segmented } from "@/components/ui/field";
import { Badge, EmptyState, Notice } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { cn, fmtDay, shiftDay, todayKey, uid } from "@/lib/utils";

const SCHEDULES: { value: Medication["schedule"]; label: string }[] = [
  { value: "daily", label: "Once a day" },
  { value: "twice-daily", label: "Twice a day" },
  { value: "weekly", label: "Once a week" },
  { value: "as-needed", label: "As needed" },
];

function blank(): Medication {
  return { id: uid("med"), name: "", kind: "medication", schedule: "daily", times: ["08:00"], reminders: true, active: true, startDate: todayKey() };
}

function Editor({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: Medication }) {
  const { upsert } = useWellness();
  const toast = useToast();
  const [m, setM] = useState<Medication>(blank());
  const [err, setErr] = useState<string>();
  useEffect(() => {
    if (open) {
      setM(initial ? { ...initial } : blank());
      setErr(undefined);
    }
  }, [open, initial]);
  const set = <K extends keyof Medication>(k: K, v: Medication[K]) => setM((x) => ({ ...x, [k]: v }));
  const setSchedule = (s: Medication["schedule"]) => setM((x) => ({ ...x, schedule: s, times: s === "twice-daily" ? [x.times[0] ?? "08:00", x.times[1] ?? "20:00"] : s === "as-needed" ? [] : [x.times[0] ?? "08:00"] }));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initial ? "Edit" : "Add medication or supplement"}
      description="Enter details exactly as given by your prescriber, pharmacist or the label."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (!m.name.trim()) return setErr("Please enter a name.");
              if (m.endDate && m.startDate && m.endDate < m.startDate) return setErr("The end date needs to be after the start date.");
              upsert("medications", { ...m, name: m.name.trim() });
              toast(initial ? "Saved" : `${m.name.trim()} added`);
              onClose();
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Segmented label="Type" value={m.kind} onChange={(v) => set("kind", v)} options={[{ value: "medication", label: "Medication" }, { value: "supplement", label: "Supplement" }]} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" error={err}>
            {(p) => <Input data-autofocus value={m.name} onChange={(e) => set("name", e.target.value)} {...p} />}
          </Field>
          <Field label="Dosage" optional hint="As written on your prescription or label">
            {(p) => <Input value={m.dosage ?? ""} onChange={(e) => set("dosage", e.target.value || undefined)} placeholder="e.g. 1 tablet" {...p} />}
          </Field>
          <Field label="Schedule">
            {(p) => (
              <Select value={m.schedule} onChange={(e) => setSchedule(e.target.value as Medication["schedule"])} {...p}>
                {SCHEDULES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          {m.times.map((t, i) => (
            <Field key={i} label={m.times.length > 1 ? `Time ${i + 1}` : "Time"}>
              {(p) => <Input type="time" value={t} onChange={(e) => set("times", m.times.map((x, j) => (j === i ? e.target.value : x)))} {...p} />}
            </Field>
          ))}
          <Field label="Start date" optional>
            {(p) => <Input type="date" value={m.startDate ?? ""} onChange={(e) => set("startDate", e.target.value || undefined)} {...p} />}
          </Field>
          <Field label="End date" optional>
            {(p) => <Input type="date" value={m.endDate ?? ""} onChange={(e) => set("endDate", e.target.value || undefined)} {...p} />}
          </Field>
        </div>
        {m.schedule !== "as-needed" && <Switch checked={m.reminders} onChange={(v) => set("reminders", v)} label="Reminders" description="Discreet: shows “Time for your reminder” — never the medication name — unless you change lock-screen settings." />}
        <Field label="Notes" optional>
          {(p) => <Textarea value={m.notes ?? ""} onChange={(e) => set("notes", e.target.value || undefined)} placeholder="e.g. Take with food" {...p} />}
        </Field>
      </div>
    </Dialog>
  );
}

const STATUS_META: Record<MedicationLog["status"], { label: string; icon: typeof Check; cls: string }> = {
  taken: { label: "Taken", icon: Check, cls: "bg-success-bg text-success" },
  skipped: { label: "Skipped", icon: X, cls: "bg-surface-3 text-ink-muted" },
  snoozed: { label: "Snoozed", icon: Clock, cls: "bg-warning-bg text-warning" },
};

export default function MedicationsPage() {
  const { state, upsert, remove, update } = useWellness();
  const toast = useToast();
  const router = useRouter();
  const [editing, setEditing] = useState<{ med?: Medication } | null>(null);
  const [del, setDel] = useState<Medication | null>(null);
  const [disable, setDisable] = useState(false);
  const today = todayKey();

  useEffect(() => {
    if (window.location.hash === "#new") {
      setEditing({});
      history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const active = state.medications.filter((m) => m.active && (!m.endDate || m.endDate >= today));
  const doses = active.flatMap((m) => m.times.map((t) => ({ m, time: t }))).sort((a, b) => a.time.localeCompare(b.time));
  const logFor = (medId: string, date: string, time?: string) => state.medicationLogs.find((l) => l.medicationId === medId && l.date === date && (time === undefined || l.time === time));
  const week = Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6));

  const ack = (m: Medication, time: string, status: MedicationLog["status"]) => {
    const existing = logFor(m.id, today, time);
    const id = existing?.id ?? uid("ml");
    upsert("medicationLogs", { id, medicationId: m.id, date: today, time, status, at: new Date().toISOString() });
    toast(`${STATUS_META[status].label}: ${m.name}`, { action: { label: "Undo", onClick: () => (existing ? upsert("medicationLogs", existing) : remove("medicationLogs", id)) } });
  };

  if (!state.modules.medications) {
    return (
      <div>
        <PageHeader eyebrow="Medications" title="Medication tracking is off" />
        <EmptyState icon={Pill} title="This feature is switched off" action={<Button onClick={() => update((s) => ({ ...s, modules: { ...s.modules, medications: true } }))}>Turn on</Button>}>
          Your previous list is kept, but hidden. Turn it back on any time.
        </EmptyState>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Medications & supplements"
        title="Your list"
        description="A simple record of what you take and when. Wren never recommends medications or doses."
        actions={
          <>
            <Button icon={<Plus aria-hidden className="h-4 w-4" />} onClick={() => setEditing({})}>
              Add
            </Button>
            <Button variant="ghost" icon={<Power aria-hidden className="h-4 w-4" />} onClick={() => setDisable(true)}>
              Turn off
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Today" description={fmtDay(today, "EEEE d MMMM")} />
            {doses.length ? (
              <ul className="divide-y divide-line">
                {doses.map(({ m, time }) => {
                  const log = logFor(m.id, today, time);
                  const S = log ? STATUS_META[log.status] : undefined;
                  return (
                    <li key={m.id + time} className="flex flex-wrap items-center gap-3 py-3">
                      <span className="w-14 text-sm font-semibold text-ink tabular-nums">{time}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-ink">{m.name}</span>
                        <span className="block text-sm text-ink-muted">{[m.dosage, m.notes].filter(Boolean).join(" · ")}</span>
                      </span>
                      {S ? (
                        <span className="flex items-center gap-2">
                          <Badge className={S.cls} icon={<S.icon aria-hidden className="h-3.5 w-3.5" />}>
                            {S.label}
                          </Badge>
                          <button
                            onClick={() => log && remove("medicationLogs", log.id)}
                            className="text-xs font-medium text-ink-muted underline-offset-2 hover:underline"
                            aria-label={`Change status for ${m.name} at ${time}`}
                          >
                            Change
                          </button>
                        </span>
                      ) : (
                        <span className="flex gap-1.5">
                          <Button size="sm" onClick={() => ack(m, time, "taken")} icon={<Check aria-hidden className="h-4 w-4" />}>
                            Taken
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => ack(m, time, "skipped")}>
                            Skip
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => ack(m, time, "snoozed")} aria-label={`Snooze ${m.name}`}>
                            <Clock className="h-4 w-4" />
                          </Button>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-ink-muted">Nothing scheduled today.</p>
            )}
          </Card>

          <Card>
            <CardHeader title="Last 7 days" description="Reminder acknowledgements you recorded" />
            {active.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-sm">
                  <thead>
                    <tr className="text-xs text-ink-subtle">
                      <th scope="col" className="py-2 pr-3 text-left font-medium">
                        Name
                      </th>
                      {week.map((d) => (
                        <th key={d} scope="col" className="px-1 py-2 text-center font-medium">
                          {fmtDay(d, "EEEEE")}
                          <span className="block text-ink-subtle/80">{fmtDay(d, "d")}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {active
                      .filter((m) => m.schedule !== "as-needed")
                      .map((m) => (
                        <tr key={m.id} className="border-t border-line">
                          <th scope="row" className="py-2 pr-3 text-left font-medium text-ink">
                            {m.name}
                          </th>
                          {week.map((d) => {
                            const l = logFor(m.id, d);
                            const S = l ? STATUS_META[l.status] : undefined;
                            return (
                              <td key={d} className="px-1 py-2 text-center">
                                <span className={cn("inline-flex h-7 w-7 items-center justify-center rounded-full", S ? S.cls : "border border-dashed border-line-strong text-ink-subtle")} title={S?.label ?? "Not recorded"}>
                                  {S ? <S.icon aria-hidden className="h-3.5 w-3.5" /> : <Minus aria-hidden className="h-3 w-3" />}
                                  <span className="sr-only">{S?.label ?? "Not recorded"}</span>
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-ink-muted">No active medications.</p>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="All items" />
            {state.medications.length ? (
              <ul className="space-y-2">
                {state.medications.map((m) => (
                  <li key={m.id} className={cn("rounded-2xl border border-line p-4", !m.active && "opacity-60")}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-ink">{m.name}</p>
                        <p className="text-sm text-ink-muted">{[m.dosage, SCHEDULES.find((s) => s.value === m.schedule)?.label, m.times.join(", ")].filter(Boolean).join(" · ")}</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <Badge tone={m.kind === "supplement" ? "sage" : "lavender"}>{m.kind === "supplement" ? "Supplement" : "Medication"}</Badge>
                          {!m.active && <Badge>Paused</Badge>}
                          {m.reminders && m.schedule !== "as-needed" && <Badge tone="neutral">Reminders on</Badge>}
                        </div>
                      </div>
                      <div className="flex">
                        <Button size="icon-sm" variant="ghost" aria-label={`Edit ${m.name}`} onClick={() => setEditing({ med: m })}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="icon-sm" variant="ghost" aria-label={`Delete ${m.name}`} onClick={() => setDel(m)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <button onClick={() => upsert("medications", { ...m, active: !m.active })} className="mt-3 text-sm font-medium text-primary hover:underline">
                      {m.active ? "Pause" : "Resume"}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Pill} title="Nothing added yet" action={<Button size="sm" onClick={() => setEditing({})}>Add your first</Button>} />
            )}
          </Card>
          <Notice tone="caution" title="Wren doesn't give medication advice">
            Please don&apos;t start, stop or change a medicine or dose without speaking to your prescriber or a pharmacist.
          </Notice>
        </div>
      </div>

      <Editor open={!!editing} onClose={() => setEditing(null)} initial={editing?.med} />
      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        danger
        title={`Delete ${del?.name}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (!del) return;
          update((s) => ({ ...s, medications: s.medications.filter((m) => m.id !== del.id), medicationLogs: s.medicationLogs.filter((l) => l.medicationId !== del.id) }));
          toast("Deleted");
        }}
      >
        This removes it and its reminder history.
      </ConfirmDialog>
      <ConfirmDialog
        open={disable}
        onClose={() => setDisable(false)}
        title="Turn off medication tracking?"
        confirmLabel="Turn off"
        onConfirm={() => {
          update((s) => ({ ...s, modules: { ...s.modules, medications: false }, notifications: { ...s.notifications, medication: false } }));
          toast("Medication tracking turned off");
          router.push("/app");
        }}
      >
        It will be hidden from navigation and reminders will stop. Your list is kept and comes back if you turn it on again.
      </ConfirmDialog>
    </div>
  );
}
