"use client";

import Link from "next/link";
import { useState } from "react";
import { Baby, Bell, CalendarHeart, Plus, Stethoscope, Trash2, type LucideIcon } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { Card, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { summarizeCycle } from "@/lib/cycle";
import { pregnancyStatus } from "@/lib/pregnancy";
import { fmtDay, relativeDay, shiftDay, todayKey, uid, daysBetween } from "@/lib/utils";

interface Item {
  id: string;
  date: string;
  title: string;
  sub?: string;
  icon: LucideIcon;
  tint: string;
  href?: string;
  removable?: boolean;
}

export function Upcoming() {
  const { state, upsert, remove } = useWellness();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [date, setDate] = useState(shiftDay(todayKey(), 1));
  const today = todayKey();
  const items: Item[] = [];

  state.appointments
    .filter((a) => a.date >= today)
    .forEach((a) => items.push({ id: a.id, date: a.date, title: a.title, sub: [a.time, a.provider].filter(Boolean).join(" · "), icon: Stethoscope, tint: "bg-tint-lavender text-lavender-ink", href: "/app/appointments" }));

  if (state.journeys.some((j) => ["cycle", "fertility", "ttc"].includes(j)) && !state.journeys.includes("pregnancy")) {
    const c = summarizeCycle(state.periods, state.profile);
    if (c.nextPeriod && c.nextPeriod >= today) items.push({ id: "next-period", date: c.nextPeriod, title: "Period (estimated)", sub: "Based on your recent cycles", icon: CalendarHeart, tint: "bg-tint-blush text-rose-ink", href: "/app/calendar" });
    if ((state.journeys.includes("fertility") || state.journeys.includes("ttc")) && c.fertileStart && c.fertileStart >= today)
      items.push({ id: "fertile", date: c.fertileStart, title: "Fertile window begins (est.)", sub: "An estimate only", icon: CalendarHeart, tint: "bg-tint-lavender text-lavender-ink", href: "/app/fertility" });
  }

  const p = pregnancyStatus(state.profile);
  if (p) {
    const milestones = [
      { w: 28, t: "Third trimester begins" },
      { w: 37, t: "Early term (37 weeks)" },
      { w: 40, t: "Estimated due date" },
    ];
    const m = milestones.find((x) => x.w * 7 > p.gestationDays);
    if (m) items.push({ id: "preg-m", date: shiftDay(p.lmp, m.w * 7), title: m.t, sub: `Week ${m.w}`, icon: Baby, tint: "bg-tint-sand text-sand-ink", href: "/app/pregnancy" });
    items.push({ id: "preg-next", date: shiftDay(p.lmp, (p.week + 1) * 7), title: `Week ${p.week + 1} guide unlocks`, icon: Baby, tint: "bg-tint-sand text-sand-ink", href: "/app/pregnancy" });
  }

  state.reminders.filter((r) => r.date >= today).forEach((r) => items.push({ id: r.id, date: r.date, title: r.label, sub: "Personal reminder", icon: Bell, tint: "bg-tint-sage text-sage-ink", removable: true }));

  items.sort((a, b) => a.date.localeCompare(b.date));

  return (
    <Card>
      <CardHeader
        title="Upcoming"
        action={
          <Button size="icon-sm" variant="ghost" onClick={() => setOpen(true)} aria-label="Add personal reminder">
            <Plus className="h-4 w-4" />
          </Button>
        }
      />
      {items.length === 0 ? (
        <p className="text-sm text-ink-muted">Nothing coming up. Add an appointment or a personal reminder.</p>
      ) : (
        <ul className="-mx-2 space-y-1">
          {items.slice(0, 5).map((it) => {
            const d = daysBetween(today, it.date);
            const inner = (
              <>
                <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${it.tint}`}>
                  <it.icon aria-hidden className="h-[1.1rem] w-[1.1rem]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.9375rem] font-medium text-ink">{it.title}</span>
                  <span className="block truncate text-xs text-ink-muted">{it.sub ?? fmtDay(it.date, "EEEE d MMM")}</span>
                </span>
                <span className="shrink-0 text-right text-xs">
                  <span className="block font-semibold text-ink">{relativeDay(it.date)}</span>
                  {d > 1 && d < 7 && <span className="block text-ink-subtle">{fmtDay(it.date, "d MMM")}</span>}
                </span>
              </>
            );
            return (
              <li key={it.id} className="group flex items-center">
                {it.href ? (
                  <Link href={it.href} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 hover:bg-surface-2">
                    {inner}
                  </Link>
                ) : (
                  <div className="flex min-w-0 flex-1 items-center gap-3 p-2">{inner}</div>
                )}
                {it.removable && (
                  <button
                    onClick={() => {
                      remove("reminders", it.id);
                      toast("Reminder removed");
                    }}
                    aria-label={`Remove reminder: ${it.title}`}
                    className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-subtle hover:bg-surface-2 hover:text-error"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add a reminder"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!label.trim()}
              onClick={() => {
                upsert("reminders", { id: uid("rem"), date, label: label.trim() });
                setLabel("");
                setOpen(false);
                toast("Reminder added");
              }}
            >
              Add reminder
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="What should we remind you about?">{(p) => <Input data-autofocus value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Book a smear test" {...p} />}</Field>
          <Field label="Date">{(p) => <Input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} {...p} />}</Field>
          <p className="text-xs text-ink-subtle">Reminders appear here. Notifications follow your discreet notification settings.</p>
        </div>
      </Dialog>
    </Card>
  );
}
