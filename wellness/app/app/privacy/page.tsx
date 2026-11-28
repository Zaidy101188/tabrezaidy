"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { BellOff, Download, EyeOff, HardDrive, Lock, ServerOff, ShieldCheck, Trash2, UserX } from "lucide-react";
import type { WellnessState } from "@/types";
import { useWellness } from "@/hooks/useWellness";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, ConfirmDialog } from "@/components/ui/dialog";
import { Input, Switch } from "@/components/ui/field";
import { OptionCard } from "@/components/ui/controls";
import { Badge } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { exportAllJSON, exportCheckInsCSV, exportJournal } from "@/services/export";
import { uid } from "@/lib/utils";

type Category = { key: keyof WellnessState; label: string; count: (s: WellnessState) => number; empty: Partial<WellnessState> };

const CATEGORIES: Category[] = [
  { key: "checkIns", label: "Daily check-ins", count: (s) => s.checkIns.length, empty: { checkIns: [] } },
  { key: "periods", label: "Periods", count: (s) => s.periods.length, empty: { periods: [] } },
  { key: "fertility", label: "Fertility signs", count: (s) => s.fertility.length, empty: { fertility: [] } },
  { key: "journal", label: "Journal entries", count: (s) => s.journal.length, empty: { journal: [] } },
  { key: "menopauseLogs", label: "Menopause symptoms", count: (s) => s.menopauseLogs.length, empty: { menopauseLogs: [] } },
  { key: "feedings", label: "Feeding & nappy logs", count: (s) => s.feedings.length + s.diapers.length, empty: { feedings: [], diapers: [] } },
  { key: "recovery", label: "Recovery check-ins", count: (s) => s.recovery.length, empty: { recovery: [] } },
  { key: "pregnancyJournal", label: "Pregnancy journal & movements", count: (s) => s.pregnancyJournal.length + s.kickSessions.length, empty: { pregnancyJournal: [], kickSessions: [] } },
  { key: "appointments", label: "Appointments", count: (s) => s.appointments.length, empty: { appointments: [] } },
  { key: "medications", label: "Medications & reminders log", count: (s) => s.medications.length + s.medicationLogs.length, empty: { medications: [], medicationLogs: [] } },
  { key: "conversations", label: "Assistant conversations", count: (s) => s.conversations.length, empty: { conversations: [] } },
];

const MOCKED = [
  { area: "Storage", now: "Browser session or device storage, by your choice. Nothing leaves the browser.", prod: "Encrypted database with row-level security, encryption at rest and in transit, audit logs." },
  { area: "Sign-in & sessions", now: "None. “End session” clears this browser.", prod: "Passkeys or passwordless email, short-lived sessions, device management, optional app lock." },
  { area: "Notifications", now: "Preferences saved; reminders shown in-app only.", prod: "Push/email service honouring quiet hours and lock-screen discretion." },
  { area: "Assistant", now: "Rule-based templates on-device. No AI model.", prod: "LLM via a server route with strict safety prompt, client-side emergency screening and opt-in data access." },
  { area: "Community", now: "Sample threads; your posts stay on this device.", prod: "Accounts, human moderation, abuse reporting, PII detection before publishing." },
  { area: "Analytics", now: "None collected.", prod: "Optional, privacy-preserving product analytics that never include health data." },
];

export default function PrivacyPage() {
  const { state, update, wipeAll } = useWellness();
  const toast = useToast();
  const pv = state.privacy;
  const [del, setDel] = useState<Category | null>(null);
  const [wipe, setWipe] = useState(false);
  const [typed, setTyped] = useState("");

  const setPrivacy = (patch: Partial<typeof pv>, text: string) =>
    update((s) => ({ ...s, privacy: { ...s.privacy, ...patch, consentLog: [{ id: uid("consent"), at: new Date().toISOString(), text }, ...s.privacy.consentLog].slice(0, 50) } }));

  return (
    <div>
      <PageHeader eyebrow="Privacy" title="Privacy dashboard" description="You decide what Wren keeps, what it uses, and when it's gone. Here's everything in one place." />

      <Card tone="forest" className="mb-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: HardDrive, label: "Where your data lives", value: pv.storage === "device" ? "On this device" : "This session only" },
            { icon: ServerOff, label: "Sent to servers", value: "Nothing" },
            { icon: UserX, label: "Shared or sold", value: "Never" },
            { icon: EyeOff, label: "Used for advertising", value: "Never" },
          ].map((x) => (
            <div key={x.label}>
              <x.icon aria-hidden className="h-5 w-5 opacity-80" />
              <p className="mt-3 text-sm opacity-80">{x.label}</p>
              <p className="mt-0.5 font-serif text-2xl">{x.value}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Where should Wren keep your data?" description="Prototype storage. In production, data would be encrypted on secure servers." />
          <div className="grid gap-3" role="radiogroup" aria-label="Storage location">
            <OptionCard selected={pv.storage === "session"} onClick={() => setPrivacy({ storage: "session" }, "Storage set to this session only.")} title="This session only" description="Cleared when you close the browser. Recommended on shared devices." />
            <OptionCard selected={pv.storage === "device"} onClick={() => setPrivacy({ storage: "device" }, "Storage set to keep on this device.")} title="Keep on this device" description="Stays in this browser until you delete it. Browser storage isn't encrypted — anyone with access to this browser profile could read it." />
          </div>
          <div className="mt-4 divide-y divide-line border-t border-line">
            <Switch checked={pv.privacyScreen} onChange={(v) => setPrivacy({ privacyScreen: v }, `Privacy screen turned ${v ? "on" : "off"}.`)} label="Privacy screen" description="Blur Wren when you switch tabs or apps." />
          </div>
        </Card>

        <Card>
          <CardHeader title="Consent & personalisation" description="Every change is recorded below." />
          <div className="divide-y divide-line">
            <Switch checked={pv.personalization} onChange={(v) => setPrivacy({ personalization: v }, `Personalisation turned ${v ? "on" : "off"}.`)} label="Personalised recommendations" description="Use your logs (on this device) to tailor your dashboard. Off: a neutral layout is used." />
            <Switch checked={pv.assistantUsesLogs} onChange={(v) => setPrivacy({ assistantUsesLogs: v }, `Assistant access to logs turned ${v ? "on" : "off"}.`)} label="Assistant can read my logs" description="Off by default." />
            <Switch checked={pv.assistantHistory} onChange={(v) => update((s) => ({ ...s, conversations: v ? s.conversations : [], privacy: { ...s.privacy, assistantHistory: v, consentLog: [{ id: uid("consent"), at: new Date().toISOString(), text: `Assistant history turned ${v ? "on" : "off"}.` }, ...s.privacy.consentLog] } }))} label="Keep assistant history" description="Turning off deletes saved conversations." />
            <Switch checked={pv.communityShowJourney} onChange={(v) => setPrivacy({ communityShowJourney: v }, `Community journey label turned ${v ? "on" : "off"}.`)} label="Show my journey on community posts" />
            <Switch checked={pv.analytics} onChange={(v) => setPrivacy({ analytics: v }, `Product analytics turned ${v ? "on" : "off"}.`)} label="Help improve Wren" description="Anonymous usage counts only — never health data. (Nothing is collected in this prototype.)" />
          </div>
        </Card>

        <Card>
          <CardHeader title="Optional data" description="Sensitive categories you can skip entirely." />
          <div className="divide-y divide-line">
            <Switch checked={pv.optionalData.sexualActivity} onChange={(v) => setPrivacy({ optionalData: { ...pv.optionalData, sexualActivity: v } }, `Sexual activity logging turned ${v ? "on" : "off"}.`)} label="Sexual activity logging" description="Only appears in the fertility module." />
            <Switch checked={pv.optionalData.pregnancyDetails} onChange={(v) => setPrivacy({ optionalData: { ...pv.optionalData, pregnancyDetails: v } }, `Pregnancy details turned ${v ? "on" : "off"}.`)} label="Pregnancy details" description="Due date and week-by-week tracking." />
            <Switch
              checked={state.modules.medications}
              onChange={(v) => update((s) => ({ ...s, modules: { ...s.modules, medications: v }, privacy: { ...s.privacy, optionalData: { ...s.privacy.optionalData, medications: v }, consentLog: [{ id: uid("consent"), at: new Date().toISOString(), text: `Medication tracking turned ${v ? "on" : "off"}.` }, ...s.privacy.consentLog] } }))}
              label="Medication tracking"
            />
          </div>
          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-surface-2 p-4">
            <BellOff aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" />
            <div className="text-sm">
              <p className="font-medium text-ink">
                Lock-screen notifications: <Badge tone={state.notifications.lockScreen === "detailed" ? "warning" : "success"}>{state.notifications.lockScreen}</Badge>
              </p>
              <p className="mt-1 text-ink-muted">Pregnancy, period and other sensitive details are only shown if you choose “Detailed”.</p>
              <Link href="/app/settings#notifications" className="mt-2 inline-block font-semibold text-primary hover:underline">
                Notification settings
              </Link>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Your data" description="What's stored, by category. Delete any category on its own." />
          <ul className="divide-y divide-line">
            {CATEGORIES.map((c) => {
              const n = c.count(state);
              return (
                <li key={c.key} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="text-[0.9375rem] text-ink">{c.label}</span>
                  <span className="flex items-center gap-3">
                    <span className="text-sm text-ink-muted tabular-nums">{n}</span>
                    <Button size="icon-sm" variant="ghost" disabled={!n} aria-label={`Delete all ${c.label.toLowerCase()}`} onClick={() => setDel(c)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            <Button size="sm" variant="secondary" icon={<Download aria-hidden className="h-4 w-4" />} onClick={() => exportAllJSON(state)}>
              All data (JSON)
            </Button>
            <Button size="sm" variant="secondary" icon={<Download aria-hidden className="h-4 w-4" />} onClick={() => exportCheckInsCSV(state)}>
              Check-ins (CSV)
            </Button>
            <Button size="sm" variant="secondary" icon={<Download aria-hidden className="h-4 w-4" />} disabled={!state.journal.length} onClick={() => exportJournal(state.journal)}>
              Journal
            </Button>
          </div>
        </Card>
      </div>

      <section id="delete" className="mt-6 scroll-mt-24">
        <Card className="border-error/30">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-ink">Delete all my data</h2>
              <p className="mt-1 text-sm text-ink-muted">Permanently erases everything Wren has stored in this browser and returns you to the start. This can&apos;t be undone.</p>
            </div>
            <Button variant="danger" icon={<Trash2 aria-hidden className="h-4 w-4" />} onClick={() => setWipe(true)}>
              Delete everything
            </Button>
          </div>
        </Card>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <Card tone="sunken">
          <CardHeader title="Consent history" description="Recorded on this device" />
          {pv.consentLog.length ? (
            <ol className="max-h-80 space-y-3 overflow-y-auto">
              {pv.consentLog.map((c) => (
                <li key={c.id} className="text-sm">
                  <p className="text-ink">{c.text}</p>
                  <p className="text-xs text-ink-subtle">{format(new Date(c.at), "d MMM yyyy, HH:mm")}</p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-ink-muted">No changes yet.</p>
          )}
        </Card>
        <Card>
          <CardHeader title="What's real, what's mocked" description="This is a front-end prototype. Here's what would need backend infrastructure." icon={<ShieldCheck aria-hidden className="h-5 w-5 text-sage-ink" />} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Area
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    In this prototype
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    In production
                  </th>
                </tr>
              </thead>
              <tbody>
                {MOCKED.map((m) => (
                  <tr key={m.area} className="border-t border-line align-top">
                    <th scope="row" className="py-2.5 pr-3 font-medium text-ink">
                      {m.area}
                    </th>
                    <td className="py-2.5 pr-3 text-ink-muted">{m.now}</td>
                    <td className="py-2.5 text-ink-muted">{m.prod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={!!del}
        onClose={() => setDel(null)}
        danger
        title={`Delete ${del?.label.toLowerCase()}?`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (!del) return;
          update((s) => ({ ...s, ...del.empty, privacy: { ...s.privacy, consentLog: [{ id: uid("consent"), at: new Date().toISOString(), text: `Deleted all ${del.label.toLowerCase()}.` }, ...s.privacy.consentLog] } }));
          toast(`${del.label} deleted`);
        }}
      >
        This permanently removes {del ? del.count(state) : 0} items. Other data isn&apos;t affected.
      </ConfirmDialog>

      <Dialog
        open={wipe}
        onClose={() => {
          setWipe(false);
          setTyped("");
        }}
        title="Delete everything?"
        description="This erases all of your entries, settings and history from this browser."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setWipe(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={typed.trim().toUpperCase() !== "DELETE"}
              onClick={() => {
                wipeAll();
                window.location.href = "/";
              }}
            >
              Permanently delete
            </Button>
          </>
        }
      >
        <label htmlFor="confirm-del" className="text-sm text-ink">
          Type <span className="font-semibold">DELETE</span> to confirm
        </label>
        <Input id="confirm-del" className="mt-2" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
        <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-subtle">
          <Lock aria-hidden className="h-3.5 w-3.5" /> Tip: export a copy first if you might want it later.
        </p>
      </Dialog>
    </div>
  );
}
