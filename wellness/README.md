# Wren — adaptive women's health & wellness (prototype)

A responsive, privacy-first health companion that adapts to each life stage: cycle, fertility and trying to conceive, pregnancy, postpartum, perimenopause and menopause, and everyday wellbeing.

This is a **front-end prototype**. It runs entirely in the browser, and no data leaves the device.

## Run it

```bash
cd wellness
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out (deploy anywhere: Netlify, Vercel, S3)
npm run typecheck
```

To look around quickly, choose **"Explore the experience"** on the landing page. It loads clearly labelled demo data. The demo banner lets you switch between five personas (cycle, trying to conceive, pregnancy week 23, postpartum week 5, perimenopause) or reset the data.

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript · Tailwind CSS v4 · Recharts · Lucide · Framer Motion (onboarding transitions only) · date-fns · self-hosted DM Serif Display + Inter.

## Screens

| Area | Route |
|---|---|
| Landing page | `/` |
| Onboarding (6 steps, skippable) | `/onboarding` |
| Personalised dashboard | `/app` |
| Cycle dashboard (interactive phase ring, history, trends) | `/app/cycle` |
| Calendar (periods, estimates, check-ins, keyboard navigable) | `/app/calendar` |
| Daily check-in | `/app/check-in` |
| Fertility & TTC (BBT chart, mucus, fertile window) | `/app/fertility` |
| Pregnancy (weekly guide, checklists, journal, movement counter) | `/app/pregnancy` |
| Postpartum (recovery, feeding, pumping, bottle, nappies) | `/app/postpartum` |
| Menopause (symptoms, triggers, trends, education) | `/app/menopause` |
| Journal (search, filters, prompts, export) | `/app/journal` |
| Insights (weekly/monthly/quarterly charts and plain-language findings) | `/app/insights` |
| Health library + articles | `/app/library`, `/app/library/[slug]` |
| Wellness assistant (mock) | `/app/assistant` |
| Appointments + printable summary | `/app/appointments` |
| Medications & supplements | `/app/medications` |
| Community (prototype) | `/app/community` |
| Profile & settings | `/app/settings`, `/app/profile` |
| Privacy dashboard | `/app/privacy` |
| Health hub (mobile "Health" tab) | `/app/health` |

## Architecture

```
app/                 routes (each screen is a client component inside a shared AppShell)
components/ui/       design-system primitives: Button, Card, Field, Switch, Segmented, Dialog/Drawer,
                     Tabs, Toast, Tooltip, Slider, MoodSelector, ChipGroup, ProgressRing/Bar, Notice, EmptyState…
components/<domain>/ feature components (cycle, pregnancy, dashboard, insights, library, landing…)
hooks/useWellness    single typed store (React context) with update/upsert/remove helpers
lib/                 pure logic: cycle estimates, pregnancy dating, personalisation engine, insights
services/            storage adapter, mock assistant, export (JSON/CSV/Markdown/printable summary)
data/                demo data generator, library articles, week-by-week pregnancy guide
types/               the data model — maps 1:1 onto future database tables
```

- **Personalisation engine** (`lib/personalization.ts`): rules decide the dashboard order, the active modules and the daily recommendations from the selected journeys and recent logs. Every recommendation says why it is shown. Switching personalisation off in Privacy gives a neutral layout and stops reading logs.
- **Insights** (`lib/insights.ts`): these only count and compare what the user logged. Co-occurrences are explicitly worded as non-causal.
- **Safety**: the assistant screens for emergencies *before* replying, while the user types, with no artificial delay. It refuses to diagnose, prescribe or advise stopping medication. Urgent-help guidance is one tap away on every screen. The relevant pages carry caution messaging for reduced fetal movement, heavy postpartum bleeding and post-menopausal bleeding.

## Design system

Tokens live in `app/globals.css` as CSS variables, with light and dark themes, surfaced to Tailwind via `@theme`. The brand palette (Warm Ivory, Soft Blush, Dusty Rose, Sage, Deep Forest, Lavender, Sand, Charcoal) is extended with `-ink` text-safe companions (≥ 4.5:1 on ivory). Semantic colours cover success, warning, error and info, plus a dedicated **caution** colour for medical-safety messaging.

## Accessibility (built toward WCAG 2.2 AA)

The app includes:
- semantic landmarks and a skip link
- visible focus states
- a focus-trapped dialog stack
- tabs and calendar with arrow-key navigation
- labelled controls
- `aria-live` announcements
- text size, contrast and reduced-motion settings that also respect OS settings
- information never conveyed by colour alone: shapes and dash patterns, plus text
- a **"View as table"** alternative for every chart

## What's mocked vs. what needs a backend

| Area | Prototype | Production |
|---|---|---|
| Storage | `sessionStorage` by default; `localStorage` only on explicit opt-in (`services/storage.ts`) | Encrypted DB (e.g. Supabase + row-level security), audit logs |
| Auth & sessions | None; "End session" clears the browser | Passkeys / passwordless, short sessions, app lock |
| Notifications | Preferences + in-app reminders; lock-screen preview | Push/email service honouring quiet hours and discretion |
| Assistant | Deterministic rule-based templates, on-device | LLM behind a server route with a strict safety prompt; client-side emergency screen kept |
| Community | Sample threads (labelled); posts stay local | Accounts, human moderation, reporting pipeline, PII detection |
| Analytics | None | Optional, never includes health data |

Swapping storage only touches `services/storage.ts`. Everything else talks to the typed store.

## Content

The library articles and the pregnancy guide are written for the prototype in plain, non-prescriptive language. Before release they need review by qualified clinicians, with reviewer and date shown on each article. The testimonials on the landing page are clearly marked placeholders.
