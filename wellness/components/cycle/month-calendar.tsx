"use client";

import { useMemo, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addMonths, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek, eachDayOfInterval } from "date-fns";
import type { CheckIn } from "@/types";
import type { DayMarker } from "@/lib/cycle";
import { moodLabel } from "@/lib/constants";
import { cn, toDayKey, todayKey, fromDayKey, shiftDay } from "@/lib/utils";

export function describeDay(key: string, m?: DayMarker, ci?: CheckIn, showFertile = true) {
  const parts = [format(fromDayKey(key), "EEEE d MMMM")];
  if (key === todayKey()) parts.push("today");
  if (m?.period === "logged") parts.push(`period logged${m.flow ? `, ${m.flow} flow` : ""}`);
  if (m?.period === "predicted") parts.push("period estimated");
  if (showFertile && m?.ovulation) parts.push("estimated ovulation");
  else if (showFertile && m?.fertile) parts.push("estimated fertile day");
  if (ci?.mood) parts.push(`mood ${moodLabel(ci.mood).toLowerCase()}`);
  if (ci?.symptoms.length) parts.push(`${ci.symptoms.length} symptom${ci.symptoms.length > 1 ? "s" : ""}`);
  return parts.join(", ");
}

const moodDot: Record<string, string> = { great: "var(--sage-ink)", good: "var(--sage)", okay: "var(--sand-ink)", low: "var(--lavender-ink)", struggling: "var(--rose-ink)" };

export function MonthCalendar({
  month,
  onMonthChange,
  markers,
  checkIns,
  selected,
  onSelect,
  showFertile = true,
  weekStartsOn = 1,
  extraDots,
}: {
  month: Date;
  onMonthChange: (d: Date) => void;
  markers: Map<string, DayMarker>;
  checkIns: CheckIn[];
  selected?: string;
  onSelect: (k: string) => void;
  showFertile?: boolean;
  weekStartsOn?: 0 | 1;
  extraDots?: Map<string, string>; // e.g. BBT/menopause markers
}) {
  const ciMap = useMemo(() => new Map(checkIns.map((c) => [c.date, c])), [checkIns]);
  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(month), { weekStartsOn }), end: endOfWeek(endOfMonth(month), { weekStartsOn }) });
  const weekdays = days.slice(0, 7).map((d) => ({ short: format(d, "EEEEE"), long: format(d, "EEEE") }));
  const today = todayKey();

  const onKey = (e: KeyboardEvent, key: string) => {
    const delta = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = shiftDay(key, delta);
    onSelect(next);
    const nd = fromDayKey(next);
    if (!isSameMonth(nd, month)) onMonthChange(startOfMonth(nd));
    requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus());
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-2xl text-ink" aria-live="polite">
          {format(month, "MMMM yyyy")}
        </h2>
        <div className="flex items-center gap-1">
          <button onClick={() => onMonthChange(startOfMonth(new Date()))} className="h-9 rounded-full px-3 text-sm font-medium text-ink-muted hover:bg-surface-2 hover:text-ink">
            Today
          </button>
          <button onClick={() => onMonthChange(addMonths(month, -1))} aria-label="Previous month" className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface-2">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => onMonthChange(addMonths(month, 1))} aria-label="Next month" className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface-2">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div role="grid" aria-label={format(month, "MMMM yyyy")}>
        <div role="row" className="grid grid-cols-7 pb-2">
          {weekdays.map((w) => (
            <div key={w.long} role="columnheader" aria-label={w.long} className="text-center text-xs font-medium text-ink-subtle">
              {w.short}
            </div>
          ))}
        </div>
        {Array.from({ length: days.length / 7 }).map((_, row) => (
          <div role="row" key={row} className="grid grid-cols-7 gap-y-1">
            {days.slice(row * 7, row * 7 + 7).map((d) => {
              const key = toDayKey(d);
              const m = markers.get(key);
              const ci = ciMap.get(key);
              const inMonth = isSameMonth(d, month);
              const isSel = selected === key;
              const isToday = key === today;
              const fertile = showFertile && m?.fertile;
              const prevFertile = showFertile && markers.get(shiftDay(key, -1))?.fertile;
              const nextFertile = showFertile && markers.get(shiftDay(key, 1))?.fertile;
              return (
                <div role="gridcell" key={key} className="relative flex justify-center py-0.5" aria-selected={isSel}>
                  {fertile && (
                    <span
                      aria-hidden
                      className={cn("absolute inset-y-1 bg-tint-lavender", prevFertile && d.getDay() !== weekStartsOn ? "left-0" : "left-1 rounded-l-full", nextFertile && d.getDay() !== (weekStartsOn + 6) % 7 ? "right-0" : "right-1 rounded-r-full")}
                    />
                  )}
                  <button
                    data-day={key}
                    tabIndex={isSel || (!selected && isToday) ? 0 : -1}
                    onClick={() => onSelect(key)}
                    onKeyDown={(e) => onKey(e, key)}
                    aria-label={describeDay(key, m, ci, showFertile)}
                    aria-pressed={isSel}
                    className={cn(
                      "relative flex aspect-square w-full max-w-14 flex-col items-center justify-center rounded-full text-sm transition-colors",
                      !inMonth && "opacity-40",
                      m?.period === "logged" && "bg-rose font-semibold text-[#3b1e22]",
                      m?.period === "predicted" && "border-[1.5px] border-dashed border-rose text-rose-ink",
                      !m?.period && "hover:bg-surface-2",
                      isSel && "ring-2 ring-ink ring-offset-2 ring-offset-surface",
                      isToday && !isSel && "ring-2 ring-primary ring-offset-1 ring-offset-surface",
                    )}
                  >
                    <span className={cn("tabular-nums", isToday && "font-bold")}>{format(d, "d")}</span>
                    {showFertile && m?.ovulation && (
                      <svg aria-hidden viewBox="0 0 10 10" className="absolute top-1 right-1 h-2.5 w-2.5 text-phase-ovulation sm:top-1.5 sm:right-1.5">
                        <path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill="currentColor" />
                      </svg>
                    )}
                    <span aria-hidden className="absolute bottom-1 flex gap-0.5 sm:bottom-1.5">
                      {ci?.mood && <span className="h-1.5 w-1.5 rounded-full" style={{ background: moodDot[ci.mood] }} />}
                      {ci?.symptoms.length ? <span className="h-1.5 w-1.5 rotate-45 bg-ink-muted" /> : null}
                      {extraDots?.get(key) && <span className="h-1.5 w-1.5 rounded-sm" style={{ background: extraDots.get(key) }} />}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CalendarLegend({ showFertile = true, extra }: { showFertile?: boolean; extra?: { label: string; color: string } }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-muted" aria-label="Calendar key">
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-4 w-4 rounded-full bg-rose" /> Period (logged)
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-4 w-4 rounded-full border-[1.5px] border-dashed border-rose" /> Period (estimated)
      </li>
      {showFertile && (
        <>
          <li className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-6 rounded-full bg-tint-lavender ring-1 ring-lavender" /> Fertile window (est.)
          </li>
          <li className="flex items-center gap-2">
            <svg aria-hidden viewBox="0 0 10 10" className="h-3 w-3 text-phase-ovulation">
              <path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill="currentColor" />
            </svg>
            Ovulation (est.)
          </li>
        </>
      )}
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-2 w-2 rounded-full bg-sage" /> Mood logged
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-2 w-2 rotate-45 bg-ink-muted" /> Symptoms logged
      </li>
      {extra && (
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-2 w-2 rounded-sm" style={{ background: extra.color }} /> {extra.label}
        </li>
      )}
      <li className="flex items-center gap-2">
        <span aria-hidden className="h-4 w-4 rounded-full ring-2 ring-primary" /> Today
      </li>
    </ul>
  );
}
