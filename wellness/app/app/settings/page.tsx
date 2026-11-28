"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Bell, ChevronDown, Download, Eye, Globe, HelpCircle, KeyRound, LayoutGrid, Lock, Palette, Ruler, ScrollText, ShieldCheck, SlidersHorizontal, UserRound } from "lucide-react";
import type { AgeRange, Journey, NotificationPrefs } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Switch, Segmented } from "@/components/ui/field";
import { ChipGroup, OptionCard } from "@/components/ui/controls";
import { Notice } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { JOURNEYS, TRACKING } from "@/lib/constants";
import { exportAllJSON, exportCheckInsCSV } from "@/services/export";
import { cn, todayKey } from "@/lib/utils";

const SECTIONS = [
  { id: "profile", label: "Personal profile", icon: UserRound },
  { id: "journey", label: "Health journey", icon: SlidersHorizontal },
  { id: "tracking", label: "Tracking", icon: LayoutGrid },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance & accessibility", icon: Palette },
  { id: "units", label: "Language & units", icon: Ruler },
  { id: "data", label: "Your data", icon: Download },
  { id: "account", label: "Account & security", icon: KeyRound },
  { id: "help", label: "Help & legal", icon: HelpCircle },
];

function Section({ id, title, description, children }: { id: string; title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24">
      <Card>
        <h2 id={`${id}-h`} className="font-serif text-2xl text-ink">
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
        <div className="mt-5">{children}</div>
      </Card>
    </section>
  );
}

const FAQ = [
  { q: "Is Wren a medical device?", a: "No. Wren provides general wellness information and tools for tracking. It can't diagnose, treat or replace a healthcare professional." },
  { q: "Can I use cycle predictions as contraception?", a: "No. All cycle and fertility predictions are estimates based on the dates you log and can't be relied on to prevent pregnancy." },
  { q: "Where is my data stored in this prototype?", a: "Only in this browser — either for this session or on this device, depending on your Privacy choice. Nothing is sent to a server." },
  { q: "What happens if I change my journey?", a: "Your existing data is kept. Changing journey only changes what you see first." },
];

function LockScreenPreview({ mode }: { mode: NotificationPrefs["lockScreen"] }) {
  const text = mode === "detailed" ? "Your period may start in 2 days. Tap to log." : mode === "discreet" ? "You have a gentle reminder." : null;
  return (
    <div className="rounded-[1.75rem] bg-[#1f2a26] p-4 text-[#f4f1ea]" aria-label="Lock screen preview" role="img">
      <p className="text-center text-3xl font-light tabular-nums">09:41</p>
      <p className="mb-4 text-center text-xs opacity-70">Saturday</p>
      {text ? (
        <div className="rounded-2xl bg-white/12 p-3 backdrop-blur">
          <p className="flex items-center gap-2 text-xs opacity-80">
            <span className="inline-block h-4 w-4 rounded bg-[#a9b9a5]" /> {mode === "detailed" ? "Wren" : "Reminder"} · now
          </p>
          <p className="mt-1 text-sm">{text}</p>
        </div>
      ) : (
        <p className="rounded-2xl bg-white/8 p-3 text-center text-xs opacity-70">No notification content shown</p>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const { state, update, wipeAll } = useWellness();
  const toast = useToast();
  const [doc, setDoc] = useState<"terms" | "policy" | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [active, setActive] = useState("profile");
  const p = state.profile;
  const n = state.notifications;
  const setProfile = (patch: Partial<typeof p>) => update((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  const setN = (patch: Partial<NotificationPrefs>) => update((s) => ({ ...s, notifications: { ...s.notifications, ...patch } }));
  const setAppearance = (patch: Partial<typeof state.appearance>) => update((s) => ({ ...s, appearance: { ...s.appearance, ...patch } }));
  const j = state.journeys;

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-30% 0px -60% 0px" });
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const toggleJourney = (id: Journey) =>
    update((s) => {
      const next = s.journeys.includes(id) ? s.journeys.filter((x) => x !== id) : [...s.journeys, id];
      return { ...s, journeys: next.length ? next : ["wellness"], profile: id === "pregnancy" && !s.journeys.includes("pregnancy") ? { ...s.profile, pregnancy: { ...s.profile.pregnancy, status: "pregnant" } } : s.profile };
    });

  return (
    <div>
      <PageHeader eyebrow="Profile & settings" title="Make Wren yours" description="Everything here can be changed at any time. Nothing you've logged is lost when you change these settings." />
      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Settings sections" className="hidden lg:block">
          <ul className="sticky top-24 space-y-0.5">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined} className={cn("flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm", active === s.id ? "bg-primary-soft font-semibold text-primary" : "text-ink-muted hover:bg-surface-2 hover:text-ink")}>
                  <s.icon aria-hidden className="h-4 w-4" /> {s.label}
                </a>
              </li>
            ))}
            <li className="pt-2">
              <Link href="/app/privacy" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-muted hover:bg-surface-2 hover:text-ink">
                <ShieldCheck aria-hidden className="h-4 w-4" /> Privacy dashboard
              </Link>
            </li>
          </ul>
        </nav>

        <div className="space-y-6">
          <Section id="profile" title="Personal profile" description="All optional.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">{(pr) => <Input value={p.displayName} onChange={(e) => setProfile({ displayName: e.target.value })} {...pr} />}</Field>
              <Field label="Pronouns" optional>
                {(pr) => <Input value={p.pronouns ?? ""} onChange={(e) => setProfile({ pronouns: e.target.value || undefined })} {...pr} />}
              </Field>
              <Field label="Age range" optional>
                {(pr) => (
                  <Select value={p.ageRange ?? ""} onChange={(e) => setProfile({ ageRange: (e.target.value || undefined) as AgeRange })} {...pr}>
                    <option value="">Not set</option>
                    {["under-18", "18-24", "25-34", "35-44", "45-54", "55-64", "65+", "prefer-not"].map((a) => (
                      <option key={a} value={a}>
                        {a === "prefer-not" ? "Prefer not to say" : a === "under-18" ? "Under 18" : a.replace("-", "–")}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Timezone">{(pr) => <Input value={p.timezone} onChange={(e) => setProfile({ timezone: e.target.value })} {...pr} />}</Field>
              {(j.includes("cycle") || j.includes("fertility") || j.includes("ttc")) && (
                <>
                  <Field label="Typical cycle length (days)" optional hint="Used until you've logged two cycles">
                    {(pr) => <Input type="number" min={15} max={60} value={p.cycleLength ?? ""} onChange={(e) => setProfile({ cycleLength: e.target.value ? Number(e.target.value) : undefined })} {...pr} />}
                  </Field>
                  <Field label="Typical period length (days)" optional>
                    {(pr) => <Input type="number" min={1} max={14} value={p.periodLength ?? ""} onChange={(e) => setProfile({ periodLength: e.target.value ? Number(e.target.value) : undefined })} {...pr} />}
                  </Field>
                </>
              )}
              {j.includes("pregnancy") && (
                <>
                  <Field label="Estimated due date" optional hint="Overrides the date calculated from your last period">
                    {(pr) => <Input type="date" value={p.pregnancy?.dueDate ?? ""} onChange={(e) => setProfile({ pregnancy: { ...p.pregnancy, status: "pregnant", dueDate: e.target.value || undefined } })} {...pr} />}
                  </Field>
                  <Field label="First day of last period" optional>
                    {(pr) => <Input type="date" max={todayKey()} value={p.pregnancy?.lmp ?? ""} onChange={(e) => setProfile({ pregnancy: { ...p.pregnancy, status: "pregnant", lmp: e.target.value || undefined } })} {...pr} />}
                  </Field>
                </>
              )}
              {j.includes("postpartum") && (
                <Field label="Baby's birth date" optional>
                  {(pr) => <Input type="date" max={todayKey()} value={p.postpartum?.birthDate ?? ""} onChange={(e) => setProfile({ postpartum: { feeding: p.postpartum?.feeding ?? ["breast"], trackDiapers: p.postpartum?.trackDiapers ?? false, birthDate: e.target.value || undefined } })} {...pr} />}
                </Field>
              )}
              {j.includes("menopause") && (
                <Field label="Stage" optional>
                  {(pr) => (
                    <Select value={p.menopause?.stage ?? ""} onChange={(e) => setProfile({ menopause: e.target.value ? { ...p.menopause, stage: e.target.value as "perimenopause" } : undefined })} {...pr}>
                      <option value="">Not set</option>
                      <option value="perimenopause">Perimenopause</option>
                      <option value="menopause">Menopause</option>
                      <option value="postmenopause">Post-menopause</option>
                      <option value="unsure">Not sure</option>
                    </Select>
                  )}
                </Field>
              )}
            </div>
            <div className="mt-5">
              <ChipGroup label="Wellness goals" options={["Understand my patterns", "Feel more rested", "Manage stress", "Prepare for appointments", "Move more", "Understand my symptoms"]} value={p.wellnessGoals} onChange={(v) => setProfile({ wellnessGoals: v })} allowCustom />
            </div>
          </Section>

          <Section id="journey" title="Health journey" description="Choose one or more. Switching journeys never deletes your data — it only changes what you see.">
            <div role="group" aria-label="Health journeys" className="grid gap-3 sm:grid-cols-2">
              {JOURNEYS.map((x) => (
                <OptionCard key={x.id} multi tone={x.tone} selected={j.includes(x.id)} onClick={() => toggleJourney(x.id)} icon={<x.icon aria-hidden className="h-5 w-5" />} title={x.short} description={x.description} />
              ))}
            </div>
            {j.includes("pregnancy") && j.some((x) => ["cycle", "fertility", "ttc"].includes(x)) && (
              <Notice tone="info" className="mt-4" compact>
                While pregnancy is selected, cycle predictions are paused. Your cycle history is safe.
              </Notice>
            )}
          </Section>

          <Section id="tracking" title="Tracking & features" description="What your daily check-in asks about, and which optional features are switched on.">
            <ChipGroup label="Track in daily check-in" options={TRACKING.map((t) => t.label)} value={TRACKING.filter((t) => state.tracking.includes(t.id)).map((t) => t.label)} onChange={(v) => update((s) => ({ ...s, tracking: TRACKING.filter((t) => v.includes(t.label)).map((t) => t.id) }))} />
            <div className="mt-5 divide-y divide-line border-t border-line">
              <Switch checked={state.modules.medications} onChange={(v) => update((s) => ({ ...s, modules: { ...s.modules, medications: v } }))} label="Medication & supplement tracking" />
              <Switch checked={state.modules.assistant} onChange={(v) => update((s) => ({ ...s, modules: { ...s.modules, assistant: v } }))} label="Wellness assistant" />
              <Switch checked={state.modules.community} onChange={(v) => update((s) => ({ ...s, modules: { ...s.modules, community: v } }))} label="Community" />
              <Switch checked={state.modules.kickCounter} onChange={(v) => update((s) => ({ ...s, modules: { ...s.modules, kickCounter: v } }))} label="Pregnancy movement counter" />
            </div>
          </Section>

          <Section id="notifications" title="Notifications & reminders" description="Gentle by default. Sensitive details are never shown on your lock screen unless you choose.">
            <div className="grid gap-8 md:grid-cols-[1fr_240px]">
              <div>
                <div className="divide-y divide-line">
                  <Switch checked={n.period} onChange={(v) => setN({ period: v })} label="Period reminders" />
                  <Switch checked={n.checkIn} onChange={(v) => setN({ checkIn: v })} label="Daily check-in reminder" />
                  <Switch checked={n.appointments} onChange={(v) => setN({ appointments: v })} label="Appointment reminders" />
                  <Switch checked={n.medication} onChange={(v) => setN({ medication: v })} label="Medication reminders" disabled={!state.modules.medications} />
                  <Switch checked={n.pregnancy} onChange={(v) => setN({ pregnancy: v })} label="Pregnancy milestone reminders" />
                  <Switch checked={n.journal} onChange={(v) => setN({ journal: v })} label="Journal reminders" />
                  <Switch checked={n.wellness} onChange={(v) => setN({ wellness: v })} label="Wellness nudges" />
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Field label="Check-in reminder time">{(pr) => <Input type="time" value={n.checkInTime} onChange={(e) => setN({ checkInTime: e.target.value })} {...pr} />}</Field>
                  <Field label="Frequency">
                    {(pr) => (
                      <Select value={n.frequency} onChange={(e) => setN({ frequency: e.target.value as NotificationPrefs["frequency"] })} {...pr}>
                        <option value="minimal">Minimal — essentials only</option>
                        <option value="gentle">Gentle — a few a week</option>
                        <option value="standard">Standard</option>
                      </Select>
                    )}
                  </Field>
                  <Field label="Tone">
                    {(pr) => (
                      <Select value={n.tone} onChange={(e) => setN({ tone: e.target.value as NotificationPrefs["tone"] })} {...pr}>
                        <option value="soft-chime">Soft chime</option>
                        <option value="bell">Bell</option>
                        <option value="silent">Silent</option>
                      </Select>
                    )}
                  </Field>
                </div>
                <div className="mt-4 rounded-2xl bg-surface-2 px-4">
                  <Switch checked={n.quietHours.enabled} onChange={(v) => setN({ quietHours: { ...n.quietHours, enabled: v } })} label="Quiet hours" description="No notifications during this time." />
                  {n.quietHours.enabled && (
                    <div className="grid grid-cols-2 gap-3 pb-4">
                      <Field label="From">{(pr) => <Input type="time" value={n.quietHours.start} onChange={(e) => setN({ quietHours: { ...n.quietHours, start: e.target.value } })} {...pr} />}</Field>
                      <Field label="Until">{(pr) => <Input type="time" value={n.quietHours.end} onChange={(e) => setN({ quietHours: { ...n.quietHours, end: e.target.value } })} {...pr} />}</Field>
                    </div>
                  )}
                </div>
                <div className="mt-4 divide-y divide-line">
                  <Switch checked={n.channels.push} onChange={(v) => setN({ channels: { ...n.channels, push: v } })} label="Push notifications" description="Requires the installed app (not available in this web prototype)." />
                  <Switch checked={n.channels.email} onChange={(v) => setN({ channels: { ...n.channels, email: v } })} label="Email" description="Requires an account. Emails never include health details in the subject line." />
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-ink">Lock screen content</p>
                <Segmented
                  size="sm"
                  label="Lock screen content"
                  value={n.lockScreen}
                  onChange={(v) => setN({ lockScreen: v })}
                  options={[
                    { value: "hidden", label: "Hidden" },
                    { value: "discreet", label: "Discreet" },
                    { value: "detailed", label: "Detailed" },
                  ]}
                />
                <div className="mt-4">
                  <LockScreenPreview mode={n.lockScreen} />
                </div>
                {n.lockScreen === "detailed" && <p className="mt-3 text-xs text-warning">Detailed notifications may show cycle or pregnancy information to anyone who sees your screen.</p>}
              </div>
            </div>
          </Section>

          <Section id="appearance" title="Appearance & accessibility">
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-sm font-medium text-ink">Theme</p>
                <Segmented label="Theme" value={state.appearance.theme} onChange={(v) => setAppearance({ theme: v })} options={[{ value: "system", label: "Match device" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-ink">Text size</p>
                <Segmented
                  label="Text size"
                  value={state.appearance.textSize}
                  onChange={(v) => setAppearance({ textSize: v })}
                  options={[
                    { value: "default", label: <span className="text-sm">Default</span> },
                    { value: "large", label: <span className="text-base">Large</span> },
                    { value: "xlarge", label: <span className="text-lg">Larger</span> },
                  ]}
                />
              </div>
              <div className="divide-y divide-line border-t border-line">
                <Switch checked={state.appearance.reduceMotion} onChange={(v) => setAppearance({ reduceMotion: v })} label="Reduce motion" description="Turns off animations. Wren also follows your device setting." />
                <Switch checked={state.appearance.contrast === "more"} onChange={(v) => setAppearance({ contrast: v ? "more" : "default" })} label="Increase contrast" description="Darker secondary text and stronger borders." />
              </div>
              <p className="flex items-center gap-2 text-xs text-ink-subtle">
                <Eye aria-hidden className="h-3.5 w-3.5" /> Built toward WCAG 2.2 AA: keyboard navigation, visible focus, screen-reader labels and data tables for every chart.
              </p>
            </div>
          </Section>

          <Section id="units" title="Language & units">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Language" hint="More languages planned. Translation needs clinical review before release.">
                {(pr) => (
                  <Select value={state.appearance.language} onChange={(e) => setAppearance({ language: e.target.value as "en-GB" })} {...pr}>
                    <option value="en-GB">English (UK)</option>
                    <option value="en-US">English (US)</option>
                  </Select>
                )}
              </Field>
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink">Week starts on</p>
                <Segmented label="Week starts on" value={String(state.units.firstDayOfWeek) as "0" | "1"} onChange={(v) => update((s) => ({ ...s, units: { ...s.units, firstDayOfWeek: Number(v) as 0 | 1 } }))} options={[{ value: "1", label: "Monday" }, { value: "0", label: "Sunday" }]} />
              </div>
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink">Temperature</p>
                <Segmented label="Temperature" value={state.units.temperature} onChange={(v) => update((s) => ({ ...s, units: { ...s.units, temperature: v } }))} options={[{ value: "C", label: "°C" }, { value: "F", label: "°F" }]} />
              </div>
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink">Volume</p>
                <Segmented label="Volume" value={state.units.volume} onChange={(v) => update((s) => ({ ...s, units: { ...s.units, volume: v } }))} options={[{ value: "ml", label: "ml" }, { value: "oz", label: "fl oz" }]} />
              </div>
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink">Weight</p>
                <Segmented label="Weight" value={state.units.weight} onChange={(v) => update((s) => ({ ...s, units: { ...s.units, weight: v } }))} options={[{ value: "kg", label: "kg" }, { value: "lb", label: "lb" }]} />
              </div>
            </div>
          </Section>

          <Section id="data" title="Your data" description="Download a copy in a friendly format, or erase everything.">
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon={<Download aria-hidden className="h-4 w-4" />} onClick={() => exportAllJSON(state)}>
                Export everything (JSON)
              </Button>
              <Button variant="secondary" icon={<Download aria-hidden className="h-4 w-4" />} onClick={() => exportCheckInsCSV(state)}>
                Check-ins (CSV for spreadsheets)
              </Button>
              <ButtonLink href="/app/privacy#delete" variant="outline-danger">
                Delete my data
              </ButtonLink>
            </div>
          </Section>

          <Section id="account" title="Account & security">
            <Notice tone="info" title="Prototype: no account system">
              This prototype has no sign-in and stores nothing on a server. A production version would add passwordless or passkey sign-in, short-lived sessions with automatic sign-out, optional app lock, and encrypted, access-controlled storage.
            </Notice>
            <div className="mt-4 divide-y divide-line">
              <Switch
                checked={state.privacy.privacyScreen}
                onChange={(v) => update((s) => ({ ...s, privacy: { ...s.privacy, privacyScreen: v } }))}
                label="Privacy screen"
                description="Blur Wren whenever you switch to another tab or app."
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                icon={<Lock aria-hidden className="h-4 w-4" />}
                onClick={() => {
                  wipeAll();
                  toast("Session ended and local data cleared");
                  window.location.href = "/";
                }}
              >
                End session &amp; clear this browser
              </Button>
            </div>
          </Section>

          <Section id="help" title="Help & legal">
            <ul className="divide-y divide-line rounded-2xl border border-line">
              {FAQ.map((f, i) => (
                <li key={f.q}>
                  <button className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left font-medium text-ink" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                    {f.q}
                    <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 transition-transform", openFaq === i && "rotate-180")} />
                  </button>
                  {openFaq === i && <p className="px-4 pb-4 text-sm text-ink-muted">{f.a}</p>}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="ghost" icon={<ScrollText aria-hidden className="h-4 w-4" />} onClick={() => setDoc("terms")}>
                Terms of use
              </Button>
              <Button variant="ghost" icon={<ShieldCheck aria-hidden className="h-4 w-4" />} onClick={() => setDoc("policy")}>
                Privacy policy
              </Button>
              <Button variant="ghost" icon={<Globe aria-hidden className="h-4 w-4" />} onClick={() => toast("Support contact requires a backend service in this prototype", { tone: "info" })}>
                Contact support
              </Button>
            </div>
          </Section>
        </div>
      </div>

      <Dialog open={!!doc} onClose={() => setDoc(null)} title={doc === "terms" ? "Terms of use (summary)" : "Privacy policy (summary)"}>
        <div className="space-y-3 text-[0.9375rem] leading-relaxed text-ink">
          <Notice tone="warning" compact>
            Prototype placeholder. Final legal text must be written and reviewed by qualified counsel.
          </Notice>
          {doc === "terms" ? (
            <ul className="list-disc space-y-2 pl-5">
              <li>Wren provides general wellness information, not medical advice, diagnosis or treatment.</li>
              <li>Predictions are estimates and must not be used for contraception.</li>
              <li>In an emergency, contact emergency services — not the app.</li>
              <li>You&apos;re responsible for decisions about your care, made with your healthcare professionals.</li>
            </ul>
          ) : (
            <ul className="list-disc space-y-2 pl-5">
              <li>We collect only what you choose to enter. Everything sensitive is optional.</li>
              <li>Health data is never sold or used for advertising.</li>
              <li>Analytics, if enabled, never include health data.</li>
              <li>You can export or permanently delete your data at any time.</li>
              <li>In this prototype, all data stays in your browser.</li>
            </ul>
          )}
        </div>
      </Dialog>
    </div>
  );
}
