"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, LayoutDashboard, Lock, ShieldCheck, Sparkles, Trash2, BellOff, EyeOff } from "lucide-react";
import type { AgeRange, Journey, Profile, TrackingKey, WellnessState } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Switch, Segmented } from "@/components/ui/field";
import { ChipGroup, OptionCard } from "@/components/ui/controls";
import { Notice } from "@/components/ui/feedback";
import { Blob, Logo } from "@/components/illustrations";
import { JOURNEYS, TRACKING, journeyMeta } from "@/lib/constants";
import { overviewOrder, MODULES, isModuleActive } from "@/lib/personalization";
import { baseState } from "@/data/demo";
import { cn, shiftDay, todayKey, uid } from "@/lib/utils";

const STEPS = ["Welcome", "Your journey", "About you", "What to track", "Privacy", "Your dashboard"];

const AGE: { value: AgeRange; label: string }[] = [
  { value: "under-18", label: "Under 18" },
  { value: "18-24", label: "18–24" },
  { value: "25-34", label: "25–34" },
  { value: "35-44", label: "35–44" },
  { value: "45-54", label: "45–54" },
  { value: "55-64", label: "55–64" },
  { value: "65+", label: "65+" },
  { value: "prefer-not", label: "Prefer not to say" },
];

const GOALS = ["Understand my patterns", "Feel more rested", "Manage stress", "Prepare for appointments", "Move more", "Understand my symptoms", "Feel more in control"];

export default function OnboardingPage() {
  const router = useRouter();
  const { update, loadDemo } = useWellness();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);

  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [profile, setProfile] = useState<Profile>(() => ({ ...baseState().profile }));
  const [tracking, setTracking] = useState<TrackingKey[]>(["mood", "energy", "sleep", "symptoms"]);
  const [units, setUnits] = useState(baseState().units);
  const [privacy, setPrivacy] = useState({ storage: "session" as "session" | "device", personalization: true, notifications: true, sexualActivity: false, medications: true, assistantUsesLogs: false });

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    window.scrollTo({ top: 0 });
  };

  const draft: WellnessState = useMemo(() => {
    const b = baseState();
    return { ...b, journeys: journeys.length ? journeys : ["wellness"], tracking, profile, units };
  }, [journeys, tracking, profile, units]);

  const finish = (skip = false) => {
    update((s) => {
      const b = baseState();
      const j: Journey[] = skip || !journeys.length ? (journeys.length ? journeys : ["wellness", "mood"]) : journeys;
      const now = new Date().toISOString();
      return {
        ...b,
        appearance: s.appearance,
        onboarded: true,
        journeys: j,
        tracking: tracking.length ? tracking : ["mood"],
        profile: j.includes("pregnancy") ? { ...profile, pregnancy: { ...profile.pregnancy, status: "pregnant" } } : profile,
        units,
        notifications: {
          ...b.notifications,
          period: privacy.notifications,
          checkIn: privacy.notifications,
          appointments: privacy.notifications,
          wellness: privacy.notifications,
          pregnancy: privacy.notifications && j.includes("pregnancy"),
          medication: privacy.notifications && privacy.medications,
        },
        modules: { ...b.modules, medications: privacy.medications },
        privacy: {
          ...b.privacy,
          storage: privacy.storage,
          personalization: privacy.personalization,
          assistantUsesLogs: privacy.assistantUsesLogs,
          optionalData: { ...b.privacy.optionalData, sexualActivity: privacy.sexualActivity, medications: privacy.medications },
          consentLog: [
            { id: uid("consent"), at: now, text: `Onboarding completed. Storage: ${privacy.storage === "device" ? "this device" : "this session only"}. Personalisation ${privacy.personalization ? "on" : "off"}.` },
            ...(privacy.sexualActivity ? [{ id: uid("consent"), at: now, text: "Opted in to optional sexual activity logging." }] : []),
            ...(privacy.assistantUsesLogs ? [{ id: uid("consent"), at: now, text: "Allowed the assistant to read logs on this device." }] : []),
          ],
        },
        periods: profile.lastPeriodStart
          ? [{ id: uid("per"), start: profile.lastPeriodStart, flow: {}, end: profile.lastPeriodStart <= shiftDay(todayKey(), -5) ? shiftDay(profile.lastPeriodStart, (profile.periodLength ?? 5) - 1) : undefined }]
          : [],
      };
    });
    router.push("/app");
  };

  const has = (j: Journey) => journeys.includes(j);
  const cycleish = has("cycle") || has("fertility") || has("ttc");
  const setP = <K extends keyof Profile>(k: K, v: Profile[K]) => setProfile((p) => ({ ...p, [k]: v }));

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Blob className="pointer-events-none absolute -top-48 -right-48 h-[560px] w-[560px] text-tint-lavender" />
      <Blob variant={2} className="pointer-events-none absolute -bottom-56 -left-48 h-[560px] w-[560px] text-tint-sage" />
      <div className="relative mx-auto flex min-h-dvh max-w-2xl flex-col px-5 pt-6 pb-10 sm:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Wren home">
            <Logo />
          </Link>
          {step < 5 && (
            <button onClick={() => finish(true)} className="rounded-full px-3 py-1.5 text-sm font-medium text-ink-muted hover:bg-surface-2 hover:text-ink">
              Skip setup
            </button>
          )}
        </div>

        {/* Progress */}
        <div className="mt-8" aria-label={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`} role="group">
          <div className="flex gap-1.5" aria-hidden>
            {STEPS.map((s, i) => (
              <div key={s} className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-primary" : "bg-surface-3")} />
            ))}
          </div>
          <p className="mt-3 text-xs font-medium text-ink-subtle">
            Step {step + 1} of {STEPS.length} · {STEPS[step]}
          </p>
        </div>

        <div className="relative mt-6 flex-1">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.section
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -24 }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
              aria-live="polite"
            >
              {step === 0 && (
                <div className="pt-6 sm:pt-12">
                  <h1 className="font-serif text-[2.75rem] leading-[1.05] text-ink sm:text-6xl">
                    Welcome. <br />
                    <span className="text-ink-muted italic">This space is yours.</span>
                  </h1>
                  <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-muted">
                    Wren adapts to where you are — your cycle, a pregnancy, the weeks after birth, perimenopause, or simply feeling well. You choose what to share, and you can change it any time.
                  </p>
                  <ul className="mt-8 space-y-3">
                    {[
                      { icon: Lock, t: "Every question is optional" },
                      { icon: ShieldCheck, t: "Your data stays on this device in this prototype" },
                      { icon: Sparkles, t: "Takes about two minutes" },
                    ].map((x) => (
                      <li key={x.t} className="flex items-center gap-3 text-ink">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-tint-sage text-sage-ink">
                          <x.icon aria-hidden className="h-4 w-4" />
                        </span>
                        {x.t}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h1 className="font-serif text-4xl leading-tight text-ink">What brings you here?</h1>
                  <p className="mt-2 text-ink-muted">Choose as many as you like. Wren will only show what&apos;s relevant.</p>
                  <div role="group" aria-label="Health journeys" className="mt-6 grid gap-3 sm:grid-cols-2">
                    {JOURNEYS.map((j) => (
                      <OptionCard
                        key={j.id}
                        multi
                        tone={j.tone}
                        selected={has(j.id)}
                        onClick={() => setJourneys((cur) => (cur.includes(j.id) ? cur.filter((x) => x !== j.id) : [...cur, j.id]))}
                        icon={<j.icon aria-hidden className="h-5 w-5" />}
                        title={j.label}
                        description={j.description}
                      />
                    ))}
                  </div>
                  {has("pregnancy") && (has("cycle") || has("ttc") || has("fertility")) && (
                    <Notice tone="info" className="mt-4">
                      While pregnancy is selected, cycle predictions are paused. Your cycle history is kept safe and will be there when you need it.
                    </Notice>
                  )}
                </div>
              )}

              {step === 2 && (
                <div>
                  <h1 className="font-serif text-4xl leading-tight text-ink">A little about you</h1>
                  <p className="mt-2 text-ink-muted">All optional. Skip anything you&apos;d rather not share — the basics work without it.</p>
                  <div className="mt-6 space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="What should we call you?" optional>
                        {(p) => <Input value={profile.displayName} onChange={(e) => setP("displayName", e.target.value)} autoComplete="given-name" {...p} />}
                      </Field>
                      <Field label="Age range" optional>
                        {(p) => (
                          <Select value={profile.ageRange ?? ""} onChange={(e) => setP("ageRange", (e.target.value || undefined) as AgeRange)} {...p}>
                            <option value="">Choose…</option>
                            {AGE.map((a) => (
                              <option key={a.value} value={a.value}>
                                {a.label}
                              </option>
                            ))}
                          </Select>
                        )}
                      </Field>
                    </div>

                    {cycleish && !has("pregnancy") && (
                      <div className="grid gap-4 rounded-2xl bg-tint-blush p-4 sm:grid-cols-2">
                        <Field label="First day of your last period" optional hint="Helps estimate your current phase">
                          {(p) => <Input type="date" max={todayKey()} value={profile.lastPeriodStart ?? ""} onChange={(e) => setP("lastPeriodStart", e.target.value || undefined)} {...p} />}
                        </Field>
                        <Field label="Typical cycle length" optional hint="Not sure? Leave it — we'll learn from your logs">
                          {(p) => <Input type="number" inputMode="numeric" min={15} max={60} placeholder="e.g. 28" value={profile.cycleLength ?? ""} onChange={(e) => setP("cycleLength", e.target.value ? Number(e.target.value) : undefined)} {...p} />}
                        </Field>
                      </div>
                    )}

                    {has("pregnancy") && (
                      <div className="grid gap-4 rounded-2xl bg-tint-sand p-4 sm:grid-cols-2">
                        <Field label="Estimated due date" optional hint="From your scan or care team, if you have one">
                          {(p) => <Input type="date" value={profile.pregnancy?.dueDate ?? ""} onChange={(e) => setP("pregnancy", { status: "pregnant", lmp: profile.pregnancy?.lmp, dueDate: e.target.value || undefined })} {...p} />}
                        </Field>
                        <Field label="Or first day of last period" optional>
                          {(p) => <Input type="date" max={todayKey()} value={profile.pregnancy?.lmp ?? ""} onChange={(e) => setP("pregnancy", { status: "pregnant", dueDate: profile.pregnancy?.dueDate, lmp: e.target.value || undefined })} {...p} />}
                        </Field>
                      </div>
                    )}

                    {has("postpartum") && (
                      <div className="grid gap-4 rounded-2xl bg-tint-blush p-4 sm:grid-cols-2">
                        <Field label="Baby's birth date" optional>
                          {(p) => <Input type="date" max={todayKey()} value={profile.postpartum?.birthDate ?? ""} onChange={(e) => setP("postpartum", { feeding: profile.postpartum?.feeding ?? [], trackDiapers: profile.postpartum?.trackDiapers ?? false, birthDate: e.target.value || undefined })} {...p} />}
                        </Field>
                        <div>
                          <p className="mb-1.5 text-sm font-medium text-ink">
                            Feeding <span className="font-normal text-ink-subtle">(optional)</span>
                          </p>
                          <ChipGroup
                            hideLegend
                            label="Feeding methods"
                            options={["Breastfeeding", "Pumping", "Bottle"]}
                            value={(profile.postpartum?.feeding ?? []).map((f) => ({ breast: "Breastfeeding", pump: "Pumping", bottle: "Bottle" })[f])}
                            onChange={(v) =>
                              setP("postpartum", {
                                birthDate: profile.postpartum?.birthDate,
                                trackDiapers: profile.postpartum?.trackDiapers ?? false,
                                feeding: v.map((x) => (x === "Breastfeeding" ? "breast" : x === "Pumping" ? "pump" : "bottle")) as ("breast" | "pump" | "bottle")[],
                              })
                            }
                          />
                        </div>
                      </div>
                    )}

                    {has("menopause") && (
                      <div className="rounded-2xl bg-tint-sage p-4">
                        <Field label="Where are you right now?" optional>
                          {(p) => (
                            <Select value={profile.menopause?.stage ?? ""} onChange={(e) => setP("menopause", e.target.value ? { stage: e.target.value as "perimenopause" } : undefined)} {...p}>
                              <option value="">Choose…</option>
                              <option value="perimenopause">Perimenopause</option>
                              <option value="menopause">Menopause</option>
                              <option value="postmenopause">Post-menopause</option>
                              <option value="unsure">I&apos;m not sure</option>
                            </Select>
                          )}
                        </Field>
                      </div>
                    )}

                    <ChipGroup label="Personal wellness goals (optional)" options={GOALS} value={profile.wellnessGoals} onChange={(v) => setP("wellnessGoals", v)} allowCustom />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Timezone" hint="Detected from your device">
                        {(p) => <Input value={profile.timezone} onChange={(e) => setP("timezone", e.target.value)} {...p} />}
                      </Field>
                      <div>
                        <p className="mb-1.5 text-sm font-medium text-ink">Units</p>
                        <div className="flex flex-wrap gap-2">
                          <Segmented size="sm" label="Temperature" value={units.temperature} onChange={(v) => setUnits((u) => ({ ...u, temperature: v }))} options={[{ value: "C", label: "°C" }, { value: "F", label: "°F" }]} />
                          <Segmented size="sm" label="Volume" value={units.volume} onChange={(v) => setUnits((u) => ({ ...u, volume: v }))} options={[{ value: "ml", label: "ml" }, { value: "oz", label: "fl oz" }]} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h1 className="font-serif text-4xl leading-tight text-ink">What would you like to track?</h1>
                  <p className="mt-2 text-ink-muted">Your daily check-in will only ask about these. Fewer is fine.</p>
                  <div role="group" aria-label="Tracking preferences" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {TRACKING.map((t) => {
                      const on = tracking.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          role="checkbox"
                          aria-checked={on}
                          onClick={() => setTracking((cur) => (on ? cur.filter((x) => x !== t.id) : [...cur, t.id]))}
                          className={cn("flex flex-col items-start gap-3 rounded-2xl border p-4 text-left transition-all", on ? "border-primary bg-surface shadow-soft ring-1 ring-primary" : "border-line bg-surface hover:border-line-strong")}
                        >
                          <span className="flex w-full items-center justify-between">
                            <span className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl", on ? "bg-primary-soft text-primary" : "bg-surface-2 text-ink-muted")}>
                              <t.icon aria-hidden className="h-5 w-5" />
                            </span>
                            <span aria-hidden className={cn("inline-flex h-5 w-5 items-center justify-center rounded-md border", on ? "border-primary bg-primary text-on-primary" : "border-line-strong")}>
                              {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                            </span>
                          </span>
                          <span className="font-medium text-ink">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h1 className="font-serif text-4xl leading-tight text-ink">Your privacy, your rules</h1>
                  <p className="mt-2 text-ink-muted">Here&apos;s exactly how your information is handled. You can change any of this later in Privacy.</p>
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {[
                      { icon: Lock, t: "No account needed", d: "This prototype stores everything in your browser. Nothing is sent to a server." },
                      { icon: EyeOff, t: "No ads, no selling", d: "Health data is never used for advertising or shared with third parties." },
                      { icon: BellOff, t: "Discreet by default", d: "Notifications never show health details on your lock screen unless you choose." },
                      { icon: Trash2, t: "Delete any time", d: "Export or permanently erase your data from Privacy in one step." },
                    ].map((x) => (
                      <li key={x.t} className="rounded-2xl bg-surface p-4 shadow-soft">
                        <x.icon aria-hidden className="h-5 w-5 text-sage-ink" />
                        <p className="mt-2 font-semibold text-ink">{x.t}</p>
                        <p className="mt-0.5 text-sm text-ink-muted">{x.d}</p>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 rounded-card bg-surface p-5 shadow-soft">
                    <p className="font-semibold text-ink">Where should this prototype keep your data?</p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Storage location">
                      <OptionCard selected={privacy.storage === "session"} onClick={() => setPrivacy((p) => ({ ...p, storage: "session" }))} title="This session only" description="Cleared when you close the browser. Most private." />
                      <OptionCard selected={privacy.storage === "device"} onClick={() => setPrivacy((p) => ({ ...p, storage: "device" }))} title="Keep on this device" description="Stays in this browser until you delete it. Anyone using this browser profile could see it." />
                    </div>
                    <div className="mt-4 divide-y divide-line">
                      <Switch checked={privacy.personalization} onChange={(v) => setPrivacy((p) => ({ ...p, personalization: v }))} label="Personalise my experience" description="Use my logs (on this device) to tailor recommendations and dashboard order." />
                      <Switch checked={privacy.notifications} onChange={(v) => setPrivacy((p) => ({ ...p, notifications: v }))} label="Gentle reminders" description="Discreet check-in and appointment reminders. You'll choose details later." />
                      <Switch checked={privacy.medications} onChange={(v) => setPrivacy((p) => ({ ...p, medications: v }))} label="Medication & supplement tracking" description="Show the medication list and reminders." />
                      <Switch checked={privacy.sexualActivity} onChange={(v) => setPrivacy((p) => ({ ...p, sexualActivity: v }))} label="Optional: sexual activity logging" description="Only shown in the fertility module, and only if you turn this on." />
                      <Switch checked={privacy.assistantUsesLogs} onChange={(v) => setPrivacy((p) => ({ ...p, assistantUsesLogs: v }))} label="Let the assistant read my logs" description="Off by default. When on, the on-device assistant can summarise what you've logged." />
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary">
                    <LayoutDashboard aria-hidden className="h-6 w-6" />
                  </span>
                  <h1 className="mt-5 font-serif text-4xl leading-tight text-ink">Your dashboard is ready{profile.displayName ? `, ${profile.displayName}` : ""}.</h1>
                  <p className="mt-2 text-ink-muted">Based on your choices, here&apos;s what you&apos;ll see first. You can change your journey at any time without losing anything.</p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-card bg-surface p-5 shadow-soft">
                      <p className="text-xs font-semibold tracking-[0.08em] text-ink-subtle uppercase">Your journeys</p>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {(journeys.length ? journeys : (["wellness", "mood"] as Journey[])).map((j) => {
                          const m = journeyMeta(j);
                          return (
                            <li key={j} className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 text-sm text-ink">
                              <m.icon aria-hidden className="h-4 w-4 text-ink-muted" /> {m.short}
                            </li>
                          );
                        })}
                      </ul>
                      <p className="mt-5 text-xs font-semibold tracking-[0.08em] text-ink-subtle uppercase">Home shows</p>
                      <ol className="mt-2 space-y-1.5 text-sm text-ink">
                        {overviewOrder(draft).map((o, i) => (
                          <li key={o} className="flex gap-2">
                            <span className="text-ink-subtle tabular-nums">{i + 1}.</span>
                            {{ cycle: "Cycle overview & phase ring", pregnancy: "Pregnancy week & due date", postpartum: "Recovery & feeding", menopause: "Symptom summary", wellness: "Mood, energy, sleep & stress" }[o]}
                          </li>
                        ))}
                        <li className="flex gap-2">
                          <span className="text-ink-subtle">+</span> Daily check-in, recommendations & upcoming
                        </li>
                      </ol>
                    </div>
                    <div className="rounded-card bg-surface p-5 shadow-soft">
                      <p className="text-xs font-semibold tracking-[0.08em] text-ink-subtle uppercase">Modules switched on</p>
                      <ul className="mt-3 space-y-2">
                        {MODULES.filter((m) => isModuleActive(m, { ...draft, modules: { ...draft.modules, medications: privacy.medications } })).map((m) => (
                          <li key={m.id} className="flex items-center gap-2 text-sm text-ink">
                            <Check aria-hidden className="h-4 w-4 text-success" /> {m.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </motion.section>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex items-center justify-between gap-3">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => go(step - 1)} icon={<ArrowLeft aria-hidden className="h-4 w-4" />}>
              Back
            </Button>
          ) : (
            <Button
              variant="ghost"
              onClick={() => {
                loadDemo("cycle");
                router.push("/app");
              }}
            >
              Explore with demo data
            </Button>
          )}
          {step < 5 ? (
            <Button size="lg" onClick={() => go(step + 1)}>
              {step === 0 ? "Let's begin" : step === 1 && !journeys.length ? "Skip for now" : "Continue"} <ArrowRight aria-hidden className="h-4 w-4" />
            </Button>
          ) : (
            <Button size="lg" onClick={() => finish()}>
              Go to my dashboard <ArrowRight aria-hidden className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
