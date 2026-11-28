"use client";

import { useState } from "react";
import Link from "next/link";
import { format, formatDistanceToNowStrict } from "date-fns";
import { Baby, Milk, Plus, Trash2, HeartHandshake } from "lucide-react";
import type { FeedingLog, Mood, RecoveryCheckIn } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Segmented, Switch, Textarea } from "@/components/ui/field";
import { MoodSelector, Slider, Stat } from "@/components/ui/controls";
import { Badge, Notice } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { ChartFrame, TrendLines } from "@/components/insights/charts";
import { ArticleCard } from "@/components/library/article-card";
import { postpartumWeeks } from "@/lib/pregnancy";
import { ARTICLES } from "@/data/library";
import { cn, fmtDay, mlToOz, ozToMl, plural, round, shiftDay, todayKey, uid } from "@/lib/utils";

const TIMELINE = [
  { week: 0, title: "The first days", text: "Rest, skin-to-skin, and as much help as you can accept." },
  { week: 2, title: "Around two weeks", text: "The 'baby blues' usually ease by now. If low mood continues, talk to someone." },
  { week: 6, title: "Six to eight weeks", text: "A postnatal check is commonly offered — a chance to talk about how you're really doing." },
  { week: 12, title: "Around three months", text: "Many people feel more settled, but there's no deadline for recovery." },
];

function FeedDialog({ open, onClose, kind }: { open: boolean; onClose: () => void; kind: FeedingLog["kind"] }) {
  const { state, upsert } = useWellness();
  const toast = useToast();
  const unit = state.units.volume;
  const [side, setSide] = useState<FeedingLog["side"]>("left");
  const [minutes, setMinutes] = useState("15");
  const [amount, setAmount] = useState(unit === "ml" ? "90" : "3");
  const [time, setTime] = useState(() => format(new Date(), "HH:mm"));
  const [note, setNote] = useState("");
  const save = () => {
    const at = new Date(`${todayKey()}T${time}:00`).toISOString();
    const ml = kind !== "breast" && amount ? Math.round(unit === "ml" ? Number(amount) : ozToMl(Number(amount))) : undefined;
    upsert("feedings", { id: uid("feed"), at, kind, side: kind === "breast" ? side : undefined, minutes: kind !== "bottle" && minutes ? Number(minutes) : undefined, amountMl: ml, note: note || undefined });
    toast("Feed logged");
    onClose();
  };
  const title = { breast: "Breastfeed", pump: "Pumping session", bottle: "Bottle feed" }[kind];
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save</Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Time">{(p) => <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} {...p} />}</Field>
        {kind === "breast" && (
          <div>
            <p className="mb-2 text-sm font-medium text-ink">Side</p>
            <Segmented label="Side" value={side} onChange={setSide} options={[{ value: "left", label: "Left" }, { value: "right", label: "Right" }, { value: "both", label: "Both" }]} />
          </div>
        )}
        {kind !== "bottle" && <Field label="Duration (minutes)" optional>{(p) => <Input type="number" inputMode="numeric" min={0} value={minutes} onChange={(e) => setMinutes(e.target.value)} {...p} />}</Field>}
        {kind !== "breast" && <Field label={`Amount (${unit === "ml" ? "ml" : "fl oz"})`} optional>{(p) => <Input type="number" inputMode="decimal" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} {...p} />}</Field>}
        <Field label="Note" optional>
          {(p) => <Input value={note} onChange={(e) => setNote(e.target.value)} {...p} />}
        </Field>
      </div>
    </Dialog>
  );
}

function RecoveryForm() {
  const { state, upsert } = useWellness();
  const toast = useToast();
  const existing = state.recovery.find((r) => r.date === todayKey());
  const [bleeding, setBleeding] = useState<RecoveryCheckIn["bleeding"]>(existing?.bleeding);
  const [pain, setPain] = useState<number | undefined>(existing?.pain);
  const [mood, setMood] = useState<Mood | undefined>(existing?.mood);
  const [sleep, setSleep] = useState<number | undefined>(existing?.sleepHours);
  const [support, setSupport] = useState<number | undefined>(existing?.supportFelt);
  const [note, setNote] = useState(existing?.note ?? "");
  const lowMood = mood === "struggling" || mood === "low";

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        upsert("recovery", { id: existing?.id ?? uid("rec"), date: todayKey(), bleeding, pain, mood, sleepHours: sleep, supportFelt: support, note: note || undefined });
        toast(existing ? "Recovery check-in updated" : "Thank you for checking in");
      }}
    >
      <div>
        <p className="mb-2 text-[0.9375rem] font-medium text-ink">Bleeding</p>
        <Segmented label="Bleeding" value={bleeding} onChange={setBleeding} options={[{ value: "none", label: "None" }, { value: "light", label: "Light" }, { value: "moderate", label: "Moderate" }, { value: "heavy", label: "Heavy" }]} />
        {bleeding === "heavy" && (
          <Notice tone="caution" className="mt-3" compact>
            If you&apos;re soaking a pad in an hour or less, passing large clots, or feel faint, seek urgent medical help now.
          </Notice>
        )}
      </div>
      <Slider label="Pain or discomfort" min={0} max={10} value={pain} onChange={setPain} lowLabel="None" highLabel="Severe" valueText={(v) => `${v} / 10`} color="var(--rose)" />
      <MoodSelector value={mood} onChange={setMood} label="How are you feeling in yourself?" />
      {lowMood && (
        <Notice tone="info" compact>
          Feeling low after birth is common, and you deserve support. If it&apos;s lasted more than two weeks or feels overwhelming, talk to your midwife, health visitor or GP. If you have thoughts of harming yourself or your baby, get urgent help now.
        </Notice>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider label="Sleep (hours, total)" min={0} max={12} step={0.5} value={sleep} onChange={setSleep} valueText={(v) => `${v}h`} color="var(--sage-ink)" />
        <Slider label="How supported do you feel?" value={support} onChange={setSupport} lowLabel="Not at all" highLabel="Very" valueText={(v) => `${v} / 5`} color="var(--lavender-ink)" />
      </div>
      <Field label="Note" optional>
        {(p) => <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything on your mind" {...p} />}
      </Field>
      <Button type="submit">{existing ? "Update check-in" : "Save check-in"}</Button>
    </form>
  );
}

export default function PostpartumPage() {
  const { state, update, upsert, remove } = useWellness();
  const toast = useToast();
  const [feed, setFeed] = useState<FeedingLog["kind"] | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const pp = postpartumWeeks(state.profile.postpartum?.birthDate);
  const prefs = state.profile.postpartum ?? { feeding: ["breast", "pump", "bottle"] as FeedingLog["kind"][], trackDiapers: false };
  const unit = state.units.volume;
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const last24 = state.feedings.filter((f) => f.at >= since).sort((a, b) => b.at.localeCompare(a.at));
  const diapers24 = state.diapers.filter((d) => d.at >= since);
  const totalMl = last24.reduce((n, f) => n + (f.amountMl ?? 0), 0);
  const lastBreast = state.feedings.filter((f) => f.kind === "breast" && f.side).sort((a, b) => b.at.localeCompare(a.at))[0];

  const recData = Array.from({ length: 21 }, (_, i) => shiftDay(todayKey(), i - 20)).map((d) => {
    const r = state.recovery.find((x) => x.date === d);
    return { label: fmtDay(d), pain: r?.pain, sleep: r?.sleepHours };
  });

  const vol = (ml: number) => (unit === "ml" ? `${ml} ml` : `${round(mlToOz(ml), 1)} oz`);
  const active = state.journeys.includes("postpartum");

  return (
    <div>
      <PageHeader
        eyebrow="Postpartum"
        title="Recovery & feeding"
        description="Gentle tools for the weeks after birth. Log what helps, ignore what doesn't."
        actions={
          <Button variant="secondary" onClick={() => setSettingsOpen(true)}>
            Customise
          </Button>
        }
      />
      {!active && (
        <Notice tone="info" className="mb-6" title="Postpartum isn't in your current journey" action={<ButtonLink href="/app/settings#journey" size="sm" variant="secondary">Change journey</ButtonLink>}>
          You can still explore here. Add it to your journey to see it on your dashboard.
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card tone="blush" className="grain overflow-hidden">
          <p className="text-sm text-ink-muted">{state.profile.postpartum?.birthDate ? `Born ${fmtDay(state.profile.postpartum.birthDate, "d MMMM yyyy")}` : "Add your baby's birth date in settings to see your timeline"}</p>
          <p className="mt-1 font-serif text-5xl leading-none text-ink">{pp ? `${pp.weeks} weeks${pp.dayOfWeek ? `, ${plural(pp.dayOfWeek, "day")}` : ""}` : "Welcome"}</p>
          <p className="mt-3 max-w-lg text-ink-muted">Recovery isn&apos;t a race. These are common moments, not milestones to hit.</p>
          <ol className="mt-6 grid gap-3 sm:grid-cols-4">
            {TIMELINE.map((t, i) => {
              const reached = pp && pp.weeks >= t.week;
              const current = pp && reached && (!TIMELINE[i + 1] || pp.weeks < TIMELINE[i + 1].week);
              return (
                <li key={t.week} className={cn("rounded-2xl p-4", current ? "bg-surface shadow-soft" : "bg-surface/50")}>
                  <p className="flex items-center gap-2 text-xs font-medium text-ink-subtle">
                    <span aria-hidden className={cn("h-2 w-2 rounded-full", reached ? "bg-rose-ink" : "bg-line-strong")} />
                    {current && <span className="sr-only">Current: </span>}
                    {t.title}
                  </p>
                  <p className="mt-1.5 text-sm text-ink">{t.text}</p>
                </li>
              );
            })}
          </ol>
        </Card>
        <Notice tone="caution" title="Get urgent help for">
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>Heavy bleeding — soaking a pad an hour, or large clots</li>
            <li>Fever, chills, or a wound that&apos;s hot, red or oozing</li>
            <li>Severe headache, vision changes, chest pain or difficulty breathing</li>
            <li>A painful, swollen leg</li>
            <li>Thoughts of harming yourself or your baby</li>
          </ul>
          <p className="mt-2">Call your local emergency number or maternity unit. Don&apos;t wait for an app.</p>
        </Notice>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card id="feeding" className="scroll-mt-24">
          <CardHeader title="Feeding" description="Last 24 hours" icon={<Milk aria-hidden className="h-5 w-5" />} />
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-surface-2 p-3">
              <Stat label="Feeds" value={last24.length} />
            </div>
            <div className="rounded-2xl bg-surface-2 p-3">
              <Stat label="Volume" value={totalMl ? vol(totalMl).split(" ")[0] : "—"} sub={totalMl ? (unit === "ml" ? "ml" : "oz") : "bottle/pump"} />
            </div>
            <div className="rounded-2xl bg-surface-2 p-3">
              <Stat label="Last feed" value={last24[0] ? formatDistanceToNowStrict(new Date(last24[0].at)).replace(" minutes", "m").replace(" hours", "h").replace(" hour", "h") : "—"} sub={last24[0] ? "ago" : undefined} />
            </div>
          </div>
          {lastBreast && prefs.feeding.includes("breast") && <p className="mt-3 text-sm text-ink-muted">Last breastfeed side: {lastBreast.side}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {prefs.feeding.includes("breast") && (
              <Button size="sm" onClick={() => setFeed("breast")} icon={<Plus aria-hidden className="h-4 w-4" />}>
                Breastfeed
              </Button>
            )}
            {prefs.feeding.includes("pump") && (
              <Button size="sm" variant="secondary" onClick={() => setFeed("pump")} icon={<Plus aria-hidden className="h-4 w-4" />}>
                Pumping
              </Button>
            )}
            {prefs.feeding.includes("bottle") && (
              <Button size="sm" variant="secondary" onClick={() => setFeed("bottle")} icon={<Plus aria-hidden className="h-4 w-4" />}>
                Bottle
              </Button>
            )}
          </div>
          <ul className="mt-5 max-h-72 divide-y divide-line overflow-y-auto rounded-2xl border border-line">
            {last24.map((f) => (
              <li key={f.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="flex items-center gap-3">
                  <span className="w-12 text-ink-muted tabular-nums">{format(new Date(f.at), "HH:mm")}</span>
                  <Badge tone={f.kind === "breast" ? "blush" : f.kind === "pump" ? "lavender" : "sand"}>{f.kind === "breast" ? "Breast" : f.kind === "pump" ? "Pump" : "Bottle"}</Badge>
                  <span className="text-ink">{[f.side, f.minutes && `${f.minutes} min`, f.amountMl && vol(f.amountMl)].filter(Boolean).join(" · ")}</span>
                </span>
                <button
                  aria-label="Delete feed"
                  onClick={() => {
                    remove("feedings", f.id);
                    toast("Feed removed");
                  }}
                  className="rounded-full p-1.5 text-ink-subtle hover:text-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
            {!last24.length && <li className="px-4 py-3 text-sm text-ink-muted">No feeds in the last 24 hours.</li>}
          </ul>
          {prefs.trackDiapers && (
            <div className="mt-5 rounded-2xl bg-surface-2 p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 text-sm font-medium text-ink">
                  <Baby aria-hidden className="h-4 w-4" /> Nappies (24h): {diapers24.filter((d) => d.kind !== "dirty").length} wet · {diapers24.filter((d) => d.kind !== "wet").length} dirty
                </p>
              </div>
              <div className="mt-3 flex gap-2">
                {(["wet", "dirty", "both"] as const).map((k) => (
                  <Button
                    key={k}
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      upsert("diapers", { id: uid("dia"), at: new Date().toISOString(), kind: k });
                      toast(`Logged ${k} nappy`);
                    }}
                  >
                    {k[0].toUpperCase() + k.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <p className="mt-4 text-xs text-ink-subtle">If you&apos;re worried about how your baby is feeding or the number of wet nappies, contact your midwife, health visitor or GP.</p>
        </Card>

        <Card>
          <CardHeader title="Recovery check-in" description="Today · about 30 seconds" icon={<HeartHandshake aria-hidden className="h-5 w-5" />} />
          <RecoveryForm />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <ChartFrame
          title="Recovery over three weeks"
          description="Pain (0–10) and total sleep (hours) from your check-ins"
          summary="Pain and sleep from recovery check-ins over the last 21 days."
          series={[
            { key: "pain", label: "Pain (0–10)", color: "var(--rose-ink)" },
            { key: "sleep", label: "Sleep (hours)", color: "var(--sage-ink)", dash: "5 4" },
          ]}
          data={recData}
        >
          <TrendLines
            data={recData}
            series={[
              { key: "pain", label: "Pain", color: "var(--rose-ink)" },
              { key: "sleep", label: "Sleep", color: "var(--sage-ink)", dash: "5 4" },
            ]}
            domain={[0, 10]}
          />
        </ChartFrame>
        <div className="space-y-4">
          {ARTICLES.filter((a) => a.category === "Postpartum").map((a) => (
            <ArticleCard key={a.slug} article={a} layout="horizontal" />
          ))}
          <Link href="/app/appointments" className="block rounded-card bg-tint-lavender p-5 hover:brightness-[0.98]">
            <p className="font-semibold text-ink">Postnatal appointments</p>
            <p className="mt-1 text-sm text-ink-muted">Prepare questions and reminders for your check.</p>
          </Link>
        </div>
      </div>

      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Customise postpartum" size="sm">
        <div className="divide-y divide-line">
          {(["breast", "pump", "bottle"] as const).map((k) => (
            <Switch
              key={k}
              label={{ breast: "Breastfeeding log", pump: "Pumping log", bottle: "Bottle feeding log" }[k]}
              checked={prefs.feeding.includes(k)}
              onChange={(v) => update((s) => ({ ...s, profile: { ...s.profile, postpartum: { ...prefs, ...s.profile.postpartum, feeding: v ? [...prefs.feeding, k] : prefs.feeding.filter((x) => x !== k) } } }))}
            />
          ))}
          <Switch label="Nappy log" description="Optional" checked={prefs.trackDiapers} onChange={(v) => update((s) => ({ ...s, profile: { ...s.profile, postpartum: { ...prefs, ...s.profile.postpartum, trackDiapers: v } } }))} />
        </div>
      </Dialog>
      {feed && <FeedDialog open onClose={() => setFeed(null)} kind={feed} />}
    </div>
  );
}
