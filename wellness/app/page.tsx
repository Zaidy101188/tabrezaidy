"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Baby, BookOpen, CalendarHeart, Check, ChevronDown, EyeOff, HeartPulse, Leaf, Lock, Menu, ServerOff, Sparkles, SunMedium, Trash2, X, Quote, ShieldCheck } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { Blob, Logo, ArticleArt } from "@/components/illustrations";
import { Button, ButtonLink } from "@/components/ui/button";
import { PhonePreview } from "@/components/landing/phone-preview";
import { MoodFace, Slider } from "@/components/ui/controls";
import { ARTICLES, readingMinutes } from "@/data/library";
import { cn } from "@/lib/utils";

const STAGES = [
  { id: "cycle", icon: CalendarHeart, title: "Cycle awareness", text: "Understand your phases, patterns and what's typical for you — with estimates that are honest about uncertainty.", tint: "bg-tint-blush", ink: "text-rose-ink" },
  { id: "fertility", icon: Sparkles, title: "Fertility & conception", text: "Body signs, temperature and an estimated fertile window — fully optional, never a contraceptive.", tint: "bg-tint-lavender", ink: "text-lavender-ink" },
  { id: "pregnancy", icon: Baby, title: "Pregnancy", text: "A calm week-by-week guide, appointment prep and checklists that bend to your plans.", tint: "bg-tint-sand", ink: "text-sand-ink" },
  { id: "postpartum", icon: HeartPulse, title: "Postpartum", text: "Recovery check-ins and feeding logs, at your pace — with clear guidance on when to get help.", tint: "bg-tint-blush", ink: "text-rose-ink" },
  { id: "menopause", icon: Leaf, title: "Perimenopause & menopause", text: "Track hot flushes, sleep and mood, notice triggers, and describe it all clearly to a clinician.", tint: "bg-tint-sage", ink: "text-sage-ink" },
  { id: "wellness", icon: SunMedium, title: "Everyday wellbeing", text: "Mood, energy, sleep and stress — the foundations, whatever chapter you're in.", tint: "bg-tint-sand", ink: "text-sand-ink" },
];

const FAQ = [
  { q: "Is Wren a medical app?", a: "Wren is a wellness companion. It helps you track, understand and prepare — but it doesn't diagnose or treat, and it never replaces your healthcare professional." },
  { q: "Can I use Wren's predictions for contraception?", a: "No. Cycle and fertility predictions are estimates and can't be relied on to prevent pregnancy." },
  { q: "Do I have to share sensitive information?", a: "No. Every personal question is optional. The basics work without dates, and sensitive categories are off until you turn them on." },
  { q: "Who can see my data?", a: "Only you. Health data is never sold or used for advertising. You can export or delete it at any time." },
  { q: "What if my life stage changes?", a: "Change your journey in a couple of taps. Wren adapts what you see, and nothing you've logged is lost." },
];

function DemoButton({ className, children = "Explore the experience", variant = "secondary" }: { className?: string; children?: React.ReactNode; variant?: "secondary" | "ghost" }) {
  const { loadDemo } = useWellness();
  const router = useRouter();
  return (
    <Button
      size="lg"
      variant={variant}
      className={className}
      onClick={() => {
        loadDemo("cycle");
        router.push("/app");
      }}
    >
      {children}
    </Button>
  );
}

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const [mood, setMood] = useState(1);
  const [energy, setEnergy] = useState<number | undefined>(4);
  const nav = [
    { href: "#journeys", label: "Life stages" },
    { href: "#check-ins", label: "Experience" },
    { href: "#privacy", label: "Privacy" },
    { href: "#faq", label: "FAQ" },
  ];

  return (
    <div className="overflow-x-clip">
      <a href="#content" className="sr-only z-[100] rounded-full bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b border-line/60 bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Wren home">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="rounded-full px-4 py-2 text-sm text-ink-muted hover:text-ink">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/app" className="hidden rounded-full px-4 py-2 text-sm font-medium text-ink hover:bg-surface-2 sm:inline-flex">
              Sign in
            </Link>
            <ButtonLink href="/onboarding" size="sm" className="hidden sm:inline-flex">
              Start your journey
            </ButtonLink>
            <button className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-2 md:hidden" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <nav aria-label="Mobile" className="border-t border-line bg-bg px-5 py-4 md:hidden">
            <ul className="space-y-1">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} onClick={() => setMenu(false)} className="block rounded-xl px-3 py-2.5 text-ink">
                    {n.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <ButtonLink href="/onboarding" className="w-full">
                  Start your journey
                </ButtonLink>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <main id="content">
        {/* Hero */}
        <section className="relative">
          <Blob className="pointer-events-none absolute -top-32 right-[-12rem] h-[680px] w-[680px] text-tint-lavender" />
          <Blob variant={1} className="pointer-events-none absolute top-72 left-[-14rem] h-[520px] w-[520px] text-tint-sage" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pt-14 pb-20 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-24 lg:pb-28">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-xs font-medium text-ink-muted">
                <ShieldCheck aria-hidden className="h-3.5 w-3.5 text-sage-ink" /> Private by design · no ads, ever
              </p>
              <h1 className="mt-6 font-serif text-[3.2rem] leading-[0.98] tracking-tight text-ink sm:text-7xl lg:text-[5.6rem]">
                Every phase <br className="hidden sm:block" />
                of you, <span className="text-rose-ink italic">supported.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted sm:text-xl">A thoughtful companion for your health, hormones and wellbeing — through every chapter of life.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/onboarding" size="lg">
                  Start your journey <ArrowRight aria-hidden className="h-4 w-4" />
                </ButtonLink>
                <DemoButton />
              </div>
              <p className="mt-5 text-sm text-ink-subtle">Free prototype · takes two minutes · every question optional</p>
            </div>
            <div className="relative mx-auto">
              <div aria-hidden className="absolute -inset-10 rounded-full bg-gradient-to-br from-tint-blush via-transparent to-tint-sage blur-2xl" />
              <PhonePreview className="relative" scale={0.68} />
              <div aria-hidden className="absolute top-[330px] -left-60 hidden w-52 rotate-[-3deg] xl:block rounded-2xl bg-surface p-4 shadow-lift">
                <p className="text-[0.7rem] font-semibold tracking-wide text-lavender-ink uppercase">Insight</p>
                <p className="mt-1 text-sm leading-snug text-ink">On days after 7+ hours of sleep, you logged more energy.</p>
                <p className="mt-1.5 text-[0.65rem] text-ink-subtle">A pattern, not a cause.</p>
              </div>
              <div aria-hidden className="absolute -right-14 -bottom-5 hidden rounded-2xl bg-surface px-4 py-3 shadow-lift sm:block">
                <p className="flex items-center gap-2 text-sm font-medium text-ink">
                  <Lock className="h-4 w-4 text-sage-ink" /> Your data stays yours
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Life stages */}
        <section id="journeys" className="scroll-mt-16 bg-surface py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-ink-subtle uppercase">Personalised wellness</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">One companion that changes as you do.</h2>
              <p className="mt-4 text-lg text-ink-muted">Choose one journey or several. Wren only shows what&apos;s relevant — and when life moves on, so does your dashboard, without losing a thing.</p>
            </div>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {STAGES.map((s) => (
                <li key={s.id} className={cn("rounded-xl2 p-7", s.tint)}>
                  <span className={cn("inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface/80", s.ink)}>
                    <s.icon aria-hidden className="h-6 w-6" />
                  </span>
                  <h3 className="mt-6 font-serif text-2xl text-ink">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-muted">{s.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Check-ins */}
        <section id="check-ins" className="scroll-mt-16 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-ink-subtle uppercase">Daily check-ins</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">Sixty seconds. No streaks. No judgement.</h2>
              <p className="mt-4 text-lg text-ink-muted">Tap how you feel, slide your energy, note a symptom. Log only what&apos;s useful — skipping a day never costs you anything.</p>
              <ul className="mt-8 space-y-3">
                {["Mood, energy, sleep, stress, pain and symptoms", "Choose exactly what you track", "Gentle recommendations based on your day"].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-ink">
                    <Check aria-hidden className="h-5 w-5 text-sage-ink" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl2 bg-surface p-6 shadow-lift sm:p-8">
              <p className="text-xs font-semibold tracking-[0.1em] text-ink-subtle uppercase">Try it</p>
              <p className="mt-1 font-serif text-2xl text-ink">How are you, really?</p>
              <div className="mt-5 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Mood (demo)">
                {(["great", "good", "okay", "low", "struggling"] as const).map((m, i) => (
                  <button key={m} role="radio" aria-checked={mood === i} onClick={() => setMood(i)} className={cn("flex flex-col items-center gap-1.5 rounded-2xl py-3 transition-colors", mood === i ? "bg-primary-soft ring-1 ring-primary" : "bg-surface-2 hover:bg-surface-3")}>
                    <MoodFace mood={m} size={34} />
                    <span className="text-xs text-ink-muted capitalize">{m}</span>
                  </button>
                ))}
              </div>
              <div className="mt-6">
                <Slider label="Energy" value={energy} onChange={setEnergy} lowLabel="Drained" highLabel="Energised" valueText={(v) => ["Drained", "Low", "Steady", "Good", "Energised"][v - 1]} color="var(--sand-ink)" />
              </div>
              <div className="mt-5 rounded-2xl bg-tint-sage p-4">
                <p className="text-xs font-medium text-sage-ink">Suggested for today</p>
                <p className="mt-1 font-semibold text-ink">{(energy ?? 3) >= 4 ? "Movement you enjoy" : (energy ?? 3) <= 2 ? "Make room for rest" : "A short walk outside"}</p>
                <p className="text-sm text-ink-muted">Wellness ideas — never medical advice.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Insights */}
        <section className="bg-tint-lavender py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div className="order-2 rounded-xl2 bg-surface p-6 shadow-lift sm:p-8 lg:order-1">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-ink">Mood & energy</p>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-ink-muted">Last 30 days</span>
              </div>
              <svg viewBox="0 0 400 160" className="mt-4 w-full" role="img" aria-label="Example chart: mood and energy over 30 days, moving in gentle waves">
                {[30, 70, 110, 150].map((y) => (
                  <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="var(--line)" />
                ))}
                <path d="M0 90 C 40 60, 80 50, 120 70 S 200 120, 240 95 S 320 40, 400 60" fill="none" stroke="var(--lavender-ink)" strokeWidth="3" strokeLinecap="round" />
                <path d="M0 110 C 50 90, 90 80, 130 95 S 210 140, 250 120 S 330 70, 400 85" fill="none" stroke="var(--sand-ink)" strokeWidth="3" strokeDasharray="7 6" strokeLinecap="round" />
              </svg>
              <div className="mt-5 rounded-2xl bg-caution-bg p-4">
                <p className="text-sm text-ink">“You logged headaches on 4 days this month. You may want to review your entries or discuss this pattern with a healthcare professional.”</p>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-xs font-semibold tracking-[0.14em] text-lavender-ink uppercase">Health insights</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">Patterns in plain language.</h2>
              <p className="mt-4 text-lg text-ink-muted">Clear charts and honest observations drawn only from what you&apos;ve logged. We tell you when two things appear together — and we&apos;re careful never to claim one caused the other.</p>
              <p className="mt-6 text-ink">Bring a factual, printable summary to your next appointment in one tap.</p>
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="scroll-mt-16 bg-[#2a3d35] py-20 text-[#f4f1ea] sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#b5cdbd] uppercase">Privacy-first</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Supported, not monitored.</h2>
              <p className="mt-4 text-lg text-[#f4f1ea]/75">Your health information is deeply personal. Wren is built so that you stay in control of it — always.</p>
            </div>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Lock, t: "Optional by default", d: "Skip any question. Sensitive categories stay off until you choose." },
                { icon: EyeOff, t: "Never sold, never ads", d: "Your health data is not a product. It's not used for advertising." },
                { icon: ServerOff, t: "Discreet notifications", d: "Nothing sensitive on your lock screen unless you say so." },
                { icon: Trash2, t: "Export or erase", d: "Download everything, or delete it permanently — any time." },
              ].map((x) => (
                <li key={x.t} className="rounded-xl2 bg-white/6 p-6 ring-1 ring-white/10">
                  <x.icon aria-hidden className="h-6 w-6 text-[#b5cdbd]" />
                  <h3 className="mt-5 text-lg font-semibold">{x.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#f4f1ea]/70">{x.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Education */}
        <section className="py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.14em] text-ink-subtle uppercase">Health education</p>
                <h2 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">Science-informed, kindly written.</h2>
              </div>
              <p className="flex items-center gap-2 text-ink-muted">
                <BookOpen aria-hidden className="h-5 w-5" /> {ARTICLES.length} articles across 12 topics
              </p>
            </div>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {[ARTICLES[0], ARTICLES[8], ARTICLES[14]].map((a, i) => (
                <li key={a.slug} className="overflow-hidden rounded-xl2 bg-surface shadow-soft">
                  <div className="aspect-[16/10]">
                    <ArticleArt tone={a.tone} motif={a.motif} seed={i * 4} />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-medium text-ink-subtle">
                      {a.category} · {readingMinutes(a)} min read
                    </p>
                    <h3 className="mt-2 font-serif text-xl leading-snug text-ink">{a.title}</h3>
                    <p className="mt-2 text-sm text-ink-muted">{a.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Testimonials (placeholder) */}
        <section className="bg-surface py-20 sm:py-28" aria-labelledby="voices">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="voices" className="font-serif text-4xl text-ink sm:text-5xl">
                In their words
              </h2>
              <p className="rounded-full bg-warning-bg px-3 py-1 text-xs font-medium text-warning">Placeholder content — to be replaced with real, consented feedback</p>
            </div>
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                { q: "Placeholder: a quote about feeling understood rather than tracked during perimenopause.", who: "Placeholder name · Perimenopause" },
                { q: "Placeholder: a quote about bringing a clear symptom summary to a GP appointment.", who: "Placeholder name · Cycle tracking" },
                { q: "Placeholder: a quote about the postpartum check-ins feeling gentle, not pressuring.", who: "Placeholder name · Postpartum" },
              ].map((t) => (
                <li key={t.who} className="rounded-xl2 border border-dashed border-line-strong p-7">
                  <Quote aria-hidden className="h-6 w-6 text-ink-subtle" />
                  <p className="mt-4 font-serif text-xl leading-snug text-ink-muted italic">{t.q}</p>
                  <p className="mt-5 text-sm text-ink-subtle">{t.who}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-ink-subtle uppercase">FAQ</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight text-ink sm:text-5xl">Questions, answered honestly.</h2>
            </div>
            <ul className="divide-y divide-line border-y border-line">
              {FAQ.map((f) => (
                <li key={f.q}>
                  <details className="group py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium text-ink [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 leading-relaxed text-ink-muted">{f.a}</p>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 pb-20 sm:px-8">
          <div className="grain relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-tint-blush px-6 py-16 text-center sm:px-12 sm:py-24">
            <Blob className="pointer-events-none absolute -top-40 -left-40 h-[420px] w-[420px] text-blush" />
            <Blob variant={2} className="pointer-events-none absolute -right-32 -bottom-40 h-[420px] w-[420px] text-tint-sage" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-serif text-4xl leading-tight text-ink sm:text-6xl">Begin with how you feel today.</h2>
              <p className="mx-auto mt-4 max-w-lg text-lg text-ink-muted">Two minutes to set up. Change anything, any time.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <ButtonLink href="/onboarding" size="lg">
                  Start your journey <ArrowRight aria-hidden className="h-4 w-4" />
                </ButtonLink>
                <DemoButton variant="ghost">Look around with demo data</DemoButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-ink-muted">A thoughtful companion for your health, hormones and wellbeing — through every chapter of life.</p>
          </div>
          {[
            { h: "Product", l: [["Life stages", "#journeys"], ["Experience", "#check-ins"], ["Open the app", "/app"]] },
            { h: "Trust", l: [["Privacy", "#privacy"], ["FAQ", "#faq"], ["Privacy dashboard", "/app/privacy"]] },
            { h: "Support", l: [["Health library", "/app/library"], ["Help", "/app/settings#help"]] },
          ].map((c) => (
            <div key={c.h}>
              <h3 className="text-sm font-semibold text-ink">{c.h}</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {c.l.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-ink-muted hover:text-ink">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-line">
          <div className="mx-auto max-w-7xl space-y-2 px-5 py-6 text-xs leading-relaxed text-ink-subtle sm:px-8">
            <p>Wren provides general wellness information and is not a medical device. It does not diagnose, treat or replace advice from a healthcare professional. Cycle and fertility predictions are estimates and must not be used as contraception.</p>
            <p>In an emergency, call your local emergency number. · Prototype © {new Date().getFullYear()} Wren.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
