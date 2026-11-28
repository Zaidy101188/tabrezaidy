"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MessageSquarePlus, Plus, Stethoscope } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Badge, Notice } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { KickCounter } from "@/components/pregnancy/kick-counter";
import { PregnancyChecklist } from "@/components/pregnancy/checklist";
import { EstimateNote } from "@/components/dashboard/overviews";
import { pregnancyStatus } from "@/lib/pregnancy";
import { weekGuide, PREGNANCY_WEEKS } from "@/data/pregnancy";
import { fmtDay, plural, todayKey, uid } from "@/lib/utils";

function SetupPregnancy() {
  const { update } = useWellness();
  const [due, setDue] = useState("");
  const [lmp, setLmp] = useState("");
  return (
    <Card tone="sand" className="max-w-xl">
      <h2 className="font-serif text-2xl text-ink">Add your dates</h2>
      <p className="mt-1 text-ink-muted">Enter whichever you know. You can change it later — for example after a dating scan.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Estimated due date">{(p) => <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} {...p} />}</Field>
        <Field label="Or first day of last period">{(p) => <Input type="date" max={todayKey()} value={lmp} onChange={(e) => setLmp(e.target.value)} {...p} />}</Field>
      </div>
      <Button className="mt-5" disabled={!due && !lmp} onClick={() => update((s) => ({ ...s, profile: { ...s.profile, pregnancy: { status: "pregnant", dueDate: due || undefined, lmp: lmp || undefined } } }))}>
        Save
      </Button>
    </Card>
  );
}

/** Gentle abstract illustration that grows with the week. */
function GrowthArt({ week }: { week: number }) {
  const r = 18 + Math.min(40, week) * 1.6;
  return (
    <svg viewBox="0 0 200 200" className="h-44 w-44" aria-hidden>
      <circle cx="100" cy="100" r="92" fill="var(--tint-sand)" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="var(--sand)" strokeWidth="1.5" strokeDasharray="2 6" />
      <circle cx="100" cy="100" r={r} fill="var(--sand)" className="transition-all duration-700" />
      <path d={`M${100 - r * 0.45} ${100 + r * 0.1} C ${100 - r * 0.3} ${100 - r * 0.6}, ${100 + r * 0.55} ${100 - r * 0.55}, ${100 + r * 0.4} ${100 + r * 0.25}`} fill="none" stroke="var(--sand-ink)" strokeWidth="3" strokeLinecap="round" opacity="0.7" className="transition-all duration-700" />
      <circle cx={100 + r * 0.35} cy={100 - r * 0.25} r={Math.max(3, r * 0.12)} fill="var(--sand-ink)" opacity="0.8" />
    </svg>
  );
}

export default function PregnancyPage() {
  const { state, upsert, update } = useWellness();
  const toast = useToast();
  const p = pregnancyStatus(state.profile);
  const [week, setWeek] = useState(p?.week ?? 12);
  const [jOpen, setJOpen] = useState(false);
  const [entry, setEntry] = useState({ cravings: "", milestone: "", note: "" });

  useEffect(() => {
    if (p) setWeek(Math.max(4, p.week));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.week]);

  const active = state.journeys.includes("pregnancy");
  const g = weekGuide(week);
  const weeks = PREGNANCY_WEEKS.map((w) => w.week);
  const idx = weeks.indexOf(g.week);
  const nextPrenatal = state.appointments.filter((a) => a.date >= todayKey()).sort((a, b) => a.date.localeCompare(b.date))[0];

  const addQuestion = (q: string) => {
    if (!nextPrenatal) {
      toast("Create an appointment first to save questions", { tone: "info" });
      return;
    }
    if (nextPrenatal.questions.some((x) => x.text === q)) return toast("Already on your list", { tone: "info" });
    upsert("appointments", { ...nextPrenatal, questions: [...nextPrenatal.questions, { id: uid("q"), text: q, asked: false }] });
    toast(`Added to "${nextPrenatal.title}"`);
  };

  return (
    <div>
      <PageHeader eyebrow="Pregnancy" title={p ? `Week ${p.week}` : "Pregnancy"} description={p ? `Trimester ${p.trimester} · ${plural(p.daysToGo, "day")} to your estimated due date` : "A calm, week-by-week companion."} />

      {!active && (
        <Notice tone="info" className="mb-6" title="Pregnancy isn't in your current journey" action={<ButtonLink href="/app/settings#journey" size="sm" variant="secondary">Change journey</ButtonLink>}>
          You can still explore this page. Add pregnancy to your journey to see it on your dashboard.
        </Notice>
      )}

      {!p ? (
        <SetupPregnancy />
      ) : (
        <div className="space-y-6">
          <Card tone="sand" className="grain overflow-hidden">
            <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
              <GrowthArt week={p.week} />
              <div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="sand">Trimester {p.trimester}</Badge>
                  <Badge tone="neutral">Due {fmtDay(p.dueDate, "d MMMM yyyy")} (est.)</Badge>
                </div>
                <p className="mt-3 font-serif text-5xl leading-none text-ink">
                  {p.week}w {p.day}d
                </p>
                <p className="mt-2 text-ink-muted">
                  {plural(p.daysToGo, "day")} to go · {Math.round(p.progress * 100)}% of the way
                </p>
                <div className="mt-5 grid grid-cols-3 gap-1.5" aria-label={`Progress: trimester ${p.trimester}`} role="img">
                  {[
                    { t: 1, from: 0, to: 14 },
                    { t: 2, from: 14, to: 28 },
                    { t: 3, from: 28, to: 40 },
                  ].map((seg) => {
                    const fill = Math.max(0, Math.min(1, (p.gestationDays / 7 - seg.from) / (seg.to - seg.from)));
                    return (
                      <div key={seg.t}>
                        <div className="h-2.5 overflow-hidden rounded-full bg-surface/70">
                          <div className="h-full rounded-full bg-sand-ink transition-all duration-700" style={{ width: `${fill * 100}%` }} />
                        </div>
                        <p className="mt-1.5 text-xs text-ink-muted">Trimester {seg.t}</p>
                      </div>
                    );
                  })}
                </div>
                <EstimateNote className="mt-4">Due dates are estimates. Your care team&apos;s dates take priority — update them in settings.</EstimateNote>
              </div>
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <Card>
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-[0.08em] text-ink-subtle uppercase">Weekly guide</p>
                  <h2 className="font-serif text-3xl text-ink">
                    {weeks[idx + 1] && weeks[idx + 1] - g.week > 1 ? `Weeks ${g.week}–${weeks[idx + 1] - 1}` : `Week ${g.week}`}
                    {p.week >= g.week && (!weeks[idx + 1] || p.week < weeks[idx + 1]) && <span className="ml-2 align-middle text-sm font-sans font-medium text-sand-ink">· you are here</span>}
                  </h2>
                </div>
                <div className="flex gap-1">
                  <Button size="icon-sm" variant="secondary" aria-label="Previous week" disabled={idx <= 0} onClick={() => setWeek(weeks[idx - 1])}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button size="icon-sm" variant="secondary" aria-label="Next week" disabled={idx >= weeks.length - 1} onClick={() => setWeek(weeks[idx + 1])}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <section className="rounded-2xl bg-tint-sand p-5">
                  <h3 className="font-semibold text-ink">Baby&apos;s development</h3>
                  <p className="mt-1 text-xs text-ink-muted">Approximate length: {g.lengthCm} cm. Every baby grows at their own pace.</p>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink">
                    {g.development.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-2xl bg-tint-blush p-5">
                  <h3 className="font-semibold text-ink">Common changes for you</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink">
                    {g.body.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-2xl bg-tint-sage p-5">
                  <h3 className="font-semibold text-ink">Wellness ideas</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink">
                    {g.wellness.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-2xl bg-tint-lavender p-5">
                  <h3 className="font-semibold text-ink">Questions for your care team</h3>
                  <ul className="mt-3 space-y-2">
                    {g.questions.map((q) => (
                      <li key={q} className="flex items-start justify-between gap-2 text-sm text-ink">
                        <span>{q}</span>
                        <button onClick={() => addQuestion(q)} className="shrink-0 rounded-full p-1 text-lavender-ink hover:bg-lavender" aria-label={`Add "${q}" to your next appointment`}>
                          <MessageSquarePlus className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
              <p className="mt-4 text-xs text-ink-subtle">General information only. Your midwife, obstetrician or GP knows your situation best.</p>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader
                  title="Appointments"
                  icon={<Stethoscope aria-hidden className="h-5 w-5" />}
                  action={
                    <Link href="/app/appointments" className="text-sm font-semibold text-primary hover:underline">
                      Manage
                    </Link>
                  }
                />
                {state.appointments.filter((a) => a.date >= todayKey()).length ? (
                  <ul className="space-y-2">
                    {state.appointments
                      .filter((a) => a.date >= todayKey())
                      .sort((a, b) => a.date.localeCompare(b.date))
                      .slice(0, 3)
                      .map((a) => (
                        <li key={a.id} className="rounded-xl bg-surface-2 px-4 py-3">
                          <p className="font-medium text-ink">{a.title}</p>
                          <p className="text-sm text-ink-muted">
                            {fmtDay(a.date, "EEE d MMM")}
                            {a.time && ` · ${a.time}`} · {plural(a.questions.length, "question")}
                          </p>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-muted">No upcoming appointments.</p>
                )}
              </Card>
              <Card>
                <CardHeader title="Checklists" />
                <PregnancyChecklist current={p.trimester} />
              </Card>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Pregnancy journal"
                description="Cravings, milestones and moments you want to remember"
                action={
                  <Button size="sm" variant="secondary" icon={<Plus aria-hidden className="h-4 w-4" />} onClick={() => setJOpen(true)}>
                    Add
                  </Button>
                }
              />
              <ol className="relative space-y-5 border-l border-line pl-5">
                {[...state.pregnancyJournal]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((e) => (
                    <li key={e.id} className="relative">
                      <span aria-hidden className="absolute top-1.5 -left-[1.6rem] h-2.5 w-2.5 rounded-full bg-sand-ink ring-4 ring-surface" />
                      <p className="text-xs text-ink-subtle">
                        Week {e.week} · {fmtDay(e.date, "d MMM")}
                      </p>
                      {e.milestone && <p className="mt-0.5 font-semibold text-ink">{e.milestone}</p>}
                      {e.note && <p className="mt-0.5 text-sm text-ink">{e.note}</p>}
                      {e.cravings && <p className="mt-1 text-sm text-ink-muted">Craving: {e.cravings}</p>}
                    </li>
                  ))}
                {!state.pregnancyJournal.length && <li className="text-sm text-ink-muted">Your entries will appear here.</li>}
              </ol>
              <p className="mt-5 text-sm text-ink-muted">
                Log mood, energy, sleep and symptoms in your{" "}
                <Link href="/app/check-in" className="font-semibold text-primary hover:underline">
                  daily check-in
                </Link>
                .
              </p>
            </Card>
            {state.modules.kickCounter && (
              <Card>
                <CardHeader title="Movement counter" description={p.week < 24 ? "Most people use this from around 24–28 weeks, if their care team suggests it." : "Optional"} />
                <KickCounter />
              </Card>
            )}
          </div>
        </div>
      )}

      <Dialog
        open={jOpen}
        onClose={() => setJOpen(false)}
        title="New journal entry"
        footer={
          <>
            <Button variant="ghost" onClick={() => setJOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!entry.note && !entry.milestone && !entry.cravings}
              onClick={() => {
                update((s) => ({ ...s, pregnancyJournal: [...s.pregnancyJournal, { id: uid("pj"), date: todayKey(), week: p?.week ?? 0, cravings: entry.cravings || undefined, milestone: entry.milestone || undefined, note: entry.note || undefined }] }));
                setEntry({ cravings: "", milestone: "", note: "" });
                setJOpen(false);
                toast("Entry saved");
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Milestone" optional>
            {(pr) => <Input value={entry.milestone} onChange={(e) => setEntry({ ...entry, milestone: e.target.value })} placeholder="e.g. First kick felt" {...pr} />}
          </Field>
          <Field label="Cravings" optional>
            {(pr) => <Input value={entry.cravings} onChange={(e) => setEntry({ ...entry, cravings: e.target.value })} {...pr} />}
          </Field>
          <Field label="Note" optional>
            {(pr) => <Textarea value={entry.note} onChange={(e) => setEntry({ ...entry, note: e.target.value })} {...pr} />}
          </Field>
        </div>
      </Dialog>
    </div>
  );
}
