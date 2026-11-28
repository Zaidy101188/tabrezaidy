"use client";

import Link from "next/link";
import { useState } from "react";
import { Droplets, HeartPulse, NotebookPen, Pencil } from "lucide-react";
import { useWellness } from "@/hooks/useWellness";
import { useAppUI } from "@/components/layout/ui-context";
import { Badge } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { MoodFace } from "@/components/ui/controls";
import { LogPeriodDialog, FlowDrops } from "./log-period";
import { periodOn, type DayMarker } from "@/lib/cycle";
import { moodLabel } from "@/lib/constants";
import { fmtDay, todayKey } from "@/lib/utils";

export function DayDetails({ day, marker, showFertile = true }: { day: string; marker?: DayMarker; showFertile?: boolean }) {
  const { state } = useWellness();
  const ui = useAppUI();
  const [periodOpen, setPeriodOpen] = useState(false);
  const ci = state.checkIns.find((c) => c.date === day);
  const notes = state.journal.filter((j) => j.date === day);
  const period = periodOn(state.periods, day);
  const fert = state.fertility.find((f) => f.date === day);
  const future = day > todayKey();

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.08em] text-ink-subtle uppercase">{day === todayKey() ? "Today" : fmtDay(day, "EEEE")}</p>
      <h3 className="mt-1 font-serif text-3xl text-ink">{fmtDay(day, "d MMMM yyyy")}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {marker?.cycleDay && <Badge tone="neutral">Cycle day {marker.cycleDay}</Badge>}
        {marker?.period === "logged" && (
          <Badge tone="blush">
            Period <FlowDrops flow={period?.flow[day]} />
          </Badge>
        )}
        {marker?.period === "predicted" && <Badge tone="blush">Period (estimated)</Badge>}
        {showFertile && marker?.ovulation && <Badge tone="lavender">Ovulation (estimated)</Badge>}
        {showFertile && marker?.fertile && !marker?.ovulation && <Badge tone="lavender">Fertile window (estimated)</Badge>}
      </div>

      <div className="mt-5 space-y-4">
        {ci ? (
          <div className="rounded-2xl bg-surface-2 p-4">
            <div className="flex items-center gap-3">
              {ci.mood && <MoodFace mood={ci.mood} size={36} />}
              <div className="text-sm">
                <p className="font-medium text-ink">{ci.mood ? `Feeling ${moodLabel(ci.mood).toLowerCase()}` : "Checked in"}</p>
                <p className="text-ink-muted">{[ci.energy && `Energy ${ci.energy}/5`, ci.sleepHours && `${ci.sleepHours}h sleep`, ci.stress && `Stress ${ci.stress}/5`, ci.pain ? `Pain ${ci.pain}/10` : null].filter(Boolean).join(" · ")}</p>
              </div>
            </div>
            {ci.symptoms.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {ci.symptoms.map((s) => (
                  <li key={s}>
                    <Badge tone="sage">{s}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          !future && <p className="text-sm text-ink-muted">No check-in for this day.</p>
        )}
        {fert && (fert.bbt || fert.mucus) && (
          <p className="text-sm text-ink-muted">
            {fert.bbt && <>BBT {fert.bbt.toFixed(2)}°C</>}
            {fert.bbt && fert.mucus && " · "}
            {fert.mucus && <>Cervical mucus: {fert.mucus.replace("-", " ")}</>}
          </p>
        )}
        {notes.map((n) => (
          <Link key={n.id} href="/app/journal" className="block rounded-2xl border border-line p-4 hover:bg-surface-2">
            <p className="flex items-center gap-1.5 text-xs text-ink-subtle">
              <NotebookPen aria-hidden className="h-3.5 w-3.5" /> Journal
            </p>
            {n.title && <p className="mt-1 font-medium text-ink">{n.title}</p>}
            <p className="mt-1 line-clamp-3 text-sm text-ink-muted">{n.body}</p>
          </Link>
        ))}
        {period?.notes && <p className="text-sm text-ink-muted">Period note: {period.notes}</p>}
      </div>

      {!future && (
        <div className="mt-6 flex flex-wrap gap-2">
          <Button size="sm" variant={period ? "secondary" : "primary"} onClick={() => setPeriodOpen(true)} icon={period ? <Pencil aria-hidden className="h-3.5 w-3.5" /> : <Droplets aria-hidden className="h-4 w-4" />}>
            {period ? "Edit period" : "Period started"}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => ui.open("symptoms")} icon={<HeartPulse aria-hidden className="h-4 w-4" />}>
            Symptoms
          </Button>
        </div>
      )}
      {future && marker?.period === "predicted" && <p className="mt-4 text-sm text-ink-muted">This is an estimate based on your average cycle. Your body may follow a different timeline.</p>}
      <LogPeriodDialog open={periodOpen} onClose={() => setPeriodOpen(false)} period={period} defaultDate={day} />
    </div>
  );
}
