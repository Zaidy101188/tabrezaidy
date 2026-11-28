"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, CalendarDays, Clock, Copy, Download, FileText, MapPin, Pencil, Phone, Plus, Printer, Stethoscope, Trash2, X } from "lucide-react";
import type { Appointment, AppointmentType } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, ConfirmDialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea, Segmented } from "@/components/ui/field";
import { ChipGroup } from "@/components/ui/controls";
import { Badge, EmptyState, Notice } from "@/components/ui/feedback";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { buildAppointmentSummary, summaryAsText } from "@/services/export";
import { symptomCounts } from "@/lib/insights";
import { cn, downloadFile, fmtDay, plural, relativeDay, todayKey, uid } from "@/lib/utils";

const TYPES: AppointmentType[] = ["GP / primary care", "Gynaecology", "Prenatal", "Postnatal", "Fertility", "Menopause clinic", "Mental health", "Other"];
const REMINDERS: { value: Appointment["reminder"]; label: string }[] = [
  { value: "none", label: "No reminder" },
  { value: "1h", label: "1 hour before" },
  { value: "1d", label: "1 day before" },
  { value: "2d", label: "2 days before" },
];

function blank(): Appointment {
  return { id: uid("apt"), title: "", type: "GP / primary care", date: todayKey(), reminder: "1d", questions: [], symptomsToDiscuss: [] };
}

function Editor({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: Appointment }) {
  const { state, upsert } = useWellness();
  const toast = useToast();
  const [a, setA] = useState<Appointment>(blank());
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string>();
  const logged = useMemo(() => symptomCounts(state.checkIns).map((s) => s.name).concat([...new Set(state.menopauseLogs.map((l) => l.symptom))]), [state.checkIns, state.menopauseLogs]);

  useEffect(() => {
    if (open) {
      setA(initial ? structuredClone(initial) : blank());
      setErr(undefined);
      setQ("");
    }
  }, [open, initial]);

  const set = <K extends keyof Appointment>(k: K, v: Appointment[K]) => setA((x) => ({ ...x, [k]: v }));
  const addQ = () => {
    if (!q.trim()) return;
    set("questions", [...a.questions, { id: uid("q"), text: q.trim(), asked: false }]);
    setQ("");
  };
  const save = () => {
    if (!a.title.trim()) return setErr("Give the appointment a short name, e.g. “GP check-in”.");
    upsert("appointments", { ...a, title: a.title.trim() });
    toast(initial ? "Appointment updated" : "Appointment added");
    onClose();
  };
  const past = a.date < todayKey();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={initial ? "Edit appointment" : "New appointment"}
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
          <Field label="Appointment" error={err}>
            {(p) => <Input data-autofocus value={a.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. GP check-in" {...p} />}
          </Field>
          <Field label="Type">
            {(p) => (
              <Select value={a.type} onChange={(e) => set("type", e.target.value as AppointmentType)} {...p}>
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Date">{(p) => <Input type="date" value={a.date} onChange={(e) => set("date", e.target.value)} {...p} />}</Field>
          <Field label="Time" optional>
            {(p) => <Input type="time" value={a.time ?? ""} onChange={(e) => set("time", e.target.value || undefined)} {...p} />}
          </Field>
          <Field label="Healthcare provider" optional>
            {(p) => <Input value={a.provider ?? ""} onChange={(e) => set("provider", e.target.value || undefined)} placeholder="Name or clinic" {...p} />}
          </Field>
          <Field label="Location" optional>
            {(p) => <Input value={a.location ?? ""} onChange={(e) => set("location", e.target.value || undefined)} {...p} />}
          </Field>
          <Field label="Phone" optional>
            {(p) => <Input type="tel" value={a.phone ?? ""} onChange={(e) => set("phone", e.target.value || undefined)} {...p} />}
          </Field>
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink">Reminder</p>
            <Select aria-label="Reminder" value={a.reminder} onChange={(e) => set("reminder", e.target.value as Appointment["reminder"])}>
              {REMINDERS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-[0.9375rem] font-medium text-ink">Questions to ask</legend>
          <ul className="space-y-1.5">
            {a.questions.map((x) => (
              <li key={x.id} className="flex items-center gap-2 rounded-xl bg-surface-2 py-1.5 pr-1.5 pl-3 text-sm text-ink">
                <span className="flex-1">{x.text}</span>
                <button
                  aria-label={`Remove question: ${x.text}`}
                  onClick={() =>
                    set(
                      "questions",
                      a.questions.filter((y) => y.id !== x.id),
                    )
                  }
                  className="rounded-full p-1.5 text-ink-subtle hover:text-error"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-2">
            <label htmlFor="newq" className="sr-only">
              New question
            </label>
            <Input
              id="newq"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addQ();
                }
              }}
              placeholder="Type a question and press enter"
            />
            <Button variant="secondary" onClick={addQ} aria-label="Add question" size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </fieldset>

        <ChipGroup label="Symptoms to discuss" options={logged.length ? logged.slice(0, 14) : ["Headache", "Fatigue", "Pain"]} value={a.symptomsToDiscuss} onChange={(v) => set("symptomsToDiscuss", v)} allowCustom />

        {(past || initial?.notesAfter) && (
          <Field label="Notes after the appointment" optional>
            {(p) => <Textarea value={a.notesAfter ?? ""} onChange={(e) => set("notesAfter", e.target.value || undefined)} placeholder="What was discussed? Next steps?" {...p} />}
          </Field>
        )}
      </div>
    </Dialog>
  );
}

function SummaryDialog({ appt, onClose }: { appt: Appointment; onClose: () => void }) {
  const { state } = useWellness();
  const toast = useToast();
  const [days, setDays] = useState<"30" | "60" | "90">("60");
  const s = useMemo(() => buildAppointmentSummary(state, appt, Number(days)), [state, appt, days]);
  const text = summaryAsText(appt, s);

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="Appointment summary"
      description="A factual record of what you logged — no diagnosis, no interpretation."
      footer={
        <>
          <Button
            variant="ghost"
            icon={<Copy aria-hidden className="h-4 w-4" />}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                toast("Copied to clipboard");
              } catch {
                toast("Couldn't copy — try download instead", { tone: "warning" });
              }
            }}
          >
            Copy
          </Button>
          <Button variant="secondary" icon={<Download aria-hidden className="h-4 w-4" />} onClick={() => downloadFile(`summary-${appt.date}.txt`, text)}>
            Download
          </Button>
          <Button icon={<Printer aria-hidden className="h-4 w-4" />} onClick={() => window.print()}>
            Print / save PDF
          </Button>
        </>
      }
    >
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <span className="text-sm text-ink-muted">Include the last</span>
        <Segmented size="sm" label="Date range" value={days} onChange={setDays} options={[{ value: "30", label: "30 days" }, { value: "60", label: "60 days" }, { value: "90", label: "90 days" }]} />
      </div>
      <div className="print-area rounded-2xl border border-line bg-surface p-5 text-ink sm:p-7">
        <p className="text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">Health summary · prepared by me</p>
        <h3 className="mt-1 font-serif text-2xl">{appt.title}</h3>
        <p className="text-sm text-ink-muted">
          {[appt.provider, `${fmtDay(appt.date, "EEEE d MMMM yyyy")}${appt.time ? ` at ${appt.time}` : ""}`].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Covers {fmtDay(s.from, "d MMM yyyy")} – {fmtDay(s.to, "d MMM yyyy")} · {plural(s.checkIns, "daily check-in")}
        </p>

        <h4 className="mt-6 border-b border-line pb-1 text-sm font-semibold">Symptoms logged{appt.symptomsToDiscuss.length ? " (selected)" : ""}</h4>
        {s.symptoms.length ? (
          <table className="mt-2 w-full text-sm">
            <thead className="text-left text-xs text-ink-muted">
              <tr>
                <th className="py-1 font-medium">Symptom</th>
                <th className="py-1 font-medium">Frequency</th>
                <th className="py-1 font-medium">Avg. pain on those days</th>
              </tr>
            </thead>
            <tbody>
              {s.symptoms.map((x) => (
                <tr key={x.name} className="border-t border-line">
                  <td className="py-1.5">{x.name}</td>
                  <td className="py-1.5">{plural(x.days, "day")}</td>
                  <td className="py-1.5">{x.avgPain ? `${x.avgPain}/10` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">None recorded in this period.</p>
        )}

        {s.menopause.length > 0 && (
          <>
            <h4 className="mt-6 border-b border-line pb-1 text-sm font-semibold">Menopause symptoms</h4>
            <ul className="mt-2 space-y-1 text-sm">
              {s.menopause.map((m) => (
                <li key={m.name}>
                  {m.name}: {plural(m.days, "day")}, average intensity {m.avgIntensity}/5
                </li>
              ))}
            </ul>
          </>
        )}

        <h4 className="mt-6 border-b border-line pb-1 text-sm font-semibold">General</h4>
        <ul className="mt-2 grid grid-cols-3 gap-2 text-sm">
          <li>
            Mood <span className="font-semibold">{s.avgMood ?? "—"}</span>/5
          </li>
          <li>
            Sleep <span className="font-semibold">{s.avgSleep ?? "—"}</span> h
          </li>
          <li>
            Stress <span className="font-semibold">{s.avgStress ?? "—"}</span>/5
          </li>
        </ul>

        <h4 className="mt-6 border-b border-line pb-1 text-sm font-semibold">My questions</h4>
        {s.questions.length ? (
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
            {s.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">No questions added.</p>
        )}

        {s.notes.length > 0 && (
          <>
            <h4 className="mt-6 border-b border-line pb-1 text-sm font-semibold">My notes</h4>
            <ul className="mt-2 space-y-1.5 text-sm">
              {s.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </>
        )}
        <p className="mt-6 text-xs text-ink-subtle">Self-reported entries only. This summary does not contain a diagnosis.</p>
      </div>
    </Dialog>
  );
}

export default function AppointmentsPage() {
  const { state, upsert, remove } = useWellness();
  const toast = useToast();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [editing, setEditing] = useState<{ appt?: Appointment } | null>(null);
  const [summary, setSummary] = useState<Appointment | null>(null);
  const [del, setDel] = useState<Appointment | null>(null);
  const today = todayKey();
  const upcoming = state.appointments.filter((a) => a.date >= today).sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")));
  const past = state.appointments.filter((a) => a.date < today).sort((a, b) => b.date.localeCompare(a.date));
  const list = tab === "upcoming" ? upcoming : past;

  return (
    <div>
      <PageHeader
        eyebrow="Appointments"
        title="Prepare with confidence"
        description="Keep questions, symptoms and notes together — and bring a clear summary to every appointment."
        actions={
          <Button icon={<Plus aria-hidden className="h-4 w-4" />} onClick={() => setEditing({})}>
            New appointment
          </Button>
        }
      />
      <Tabs className="mb-6" label="Appointments" value={tab} onChange={setTab} tabs={[{ id: "upcoming", label: "Upcoming", count: upcoming.length }, { id: "past", label: "Past", count: past.length }]} />

      {list.length === 0 ? (
        <EmptyState icon={Stethoscope} title={tab === "upcoming" ? "No upcoming appointments" : "No past appointments"} action={tab === "upcoming" && <Button onClick={() => setEditing({})}>Add an appointment</Button>}>
          Add appointments to keep questions and reminders in one place.
        </EmptyState>
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {list.map((a) => (
            <li key={a.id}>
              <Card className="flex h-full flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-4">
                    <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-tint-lavender text-lavender-ink">
                      <span className="text-xs font-semibold uppercase">{fmtDay(a.date, "MMM")}</span>
                      <span className="font-serif text-2xl leading-none">{fmtDay(a.date, "d")}</span>
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-ink">{a.title}</h2>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <Badge tone="lavender">{a.type}</Badge>
                        {tab === "upcoming" && <Badge tone="neutral">{relativeDay(a.date)}</Badge>}
                      </div>
                    </div>
                  </div>
                  <div className="flex">
                    <Button size="icon-sm" variant="ghost" aria-label={`Edit ${a.title}`} onClick={() => setEditing({ appt: a })}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon-sm" variant="ghost" aria-label={`Delete ${a.title}`} onClick={() => setDel(a)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <ul className="mt-4 grid gap-1.5 text-sm text-ink-muted sm:grid-cols-2">
                  <li className="flex items-center gap-2">
                    <CalendarDays aria-hidden className="h-4 w-4" /> {fmtDay(a.date, "EEEE d MMM")}
                  </li>
                  {a.time && (
                    <li className="flex items-center gap-2">
                      <Clock aria-hidden className="h-4 w-4" /> {a.time}
                    </li>
                  )}
                  {a.provider && (
                    <li className="flex items-center gap-2">
                      <Stethoscope aria-hidden className="h-4 w-4" /> {a.provider}
                    </li>
                  )}
                  {a.location && (
                    <li className="flex items-center gap-2">
                      <MapPin aria-hidden className="h-4 w-4" /> {a.location}
                    </li>
                  )}
                  {a.phone && (
                    <li className="flex items-center gap-2">
                      <Phone aria-hidden className="h-4 w-4" /> <a href={`tel:${a.phone}`} className="underline">{a.phone}</a>
                    </li>
                  )}
                  {tab === "upcoming" && (
                    <li className="flex items-center gap-2">
                      <Bell aria-hidden className="h-4 w-4" /> {REMINDERS.find((r) => r.value === a.reminder)?.label}
                    </li>
                  )}
                </ul>
                {a.questions.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-1.5 text-sm font-medium text-ink">Questions</p>
                    <ul className="space-y-1">
                      {a.questions.map((q) => (
                        <li key={q.id}>
                          <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                            <input
                              type="checkbox"
                              checked={q.asked}
                              onChange={() => upsert("appointments", { ...a, questions: a.questions.map((x) => (x.id === q.id ? { ...x, asked: !x.asked } : x)) })}
                              className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
                            />
                            <span className={cn(q.asked ? "text-ink-subtle line-through" : "text-ink")}>{q.text}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {a.symptomsToDiscuss.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Symptoms to discuss">
                    {a.symptomsToDiscuss.map((s) => (
                      <li key={s}>
                        <Badge tone="sage">{s}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
                {a.notesAfter && <p className="mt-4 rounded-xl bg-surface-2 px-4 py-3 text-sm text-ink">{a.notesAfter}</p>}
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <Button size="sm" variant="soft" icon={<FileText aria-hidden className="h-4 w-4" />} onClick={() => setSummary(a)}>
                    Generate summary
                  </Button>
                  {tab === "past" && !a.notesAfter && (
                    <Button size="sm" variant="secondary" onClick={() => setEditing({ appt: a })}>
                      Add notes
                    </Button>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Notice tone="info" className="mt-8">
        Reminders in this prototype appear in-app only. Real push or email reminders need a backend notification service.
      </Notice>

      <Editor open={!!editing} onClose={() => setEditing(null)} initial={editing?.appt} />
      {summary && <SummaryDialog appt={summary} onClose={() => setSummary(null)} />}
      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        danger
        title="Delete appointment?"
        confirmLabel="Delete"
        onConfirm={() => {
          if (del) remove("appointments", del.id);
          toast("Appointment deleted");
        }}
      >
        “{del?.title}” and its questions and notes will be removed.
      </ConfirmDialog>
    </div>
  );
}
