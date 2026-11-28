import type { DayKey, PeriodLog, Profile } from "@/types";
import { average, daysBetween, round, shiftDay, stdDev, todayKey } from "./utils";
import type { Phase } from "./constants";

/**
 * Calendar-based cycle estimates.
 *
 * These use a simple, transparent method (average of recent cycle
 * lengths; ovulation estimated ~14 days before the next expected
 * period). Real cycles vary and ovulation can't be confirmed from
 * dates alone, so every output is presented as an estimate and must
 * never be used as contraception.
 */

export interface CycleRecord {
  start: DayKey;
  end?: DayKey;
  length?: number; // days until next period start
  periodDays: number;
}

export interface CycleSummary {
  hasData: boolean;
  cycles: CycleRecord[];
  avgCycle: number;
  avgPeriod: number;
  variability?: { min: number; max: number; range: number; sd?: number };
  currentStart?: DayKey;
  cycleDay?: number;
  phase?: Phase;
  nextPeriod?: DayKey;
  daysUntilNext?: number;
  lateBy?: number;
  ovulation?: DayKey;
  fertileStart?: DayKey;
  fertileEnd?: DayKey;
  basedOn: "history" | "profile" | "default";
}

export function sortPeriods(periods: PeriodLog[]) {
  return [...periods].sort((a, b) => a.start.localeCompare(b.start));
}

function periodLength(p: PeriodLog): number {
  if (p.end) return daysBetween(p.start, p.end) + 1;
  const keys = Object.keys(p.flow);
  return keys.length ? daysBetween(p.start, keys.sort().at(-1)!) + 1 : 1;
}

export function buildCycles(periods: PeriodLog[]): CycleRecord[] {
  const sorted = sortPeriods(periods);
  return sorted.map((p, i) => ({
    start: p.start,
    end: p.end,
    periodDays: periodLength(p),
    length: sorted[i + 1] ? daysBetween(p.start, sorted[i + 1].start) : undefined,
  }));
}

export function summarizeCycle(periods: PeriodLog[], profile: Profile, today: DayKey = todayKey()): CycleSummary {
  const cycles = buildCycles(periods.filter((p) => p.start <= today));
  const complete = cycles.filter((c) => c.length !== undefined).slice(-6);
  const lengths = complete.map((c) => c.length!);
  const basedOn: CycleSummary["basedOn"] = lengths.length >= 2 ? "history" : profile.cycleLength ? "profile" : "default";
  const avgCycle = Math.round(
    basedOn === "history" ? average(lengths)! : profile.cycleLength ?? 28,
  );
  const avgPeriod = Math.round(average(cycles.slice(-6).map((c) => c.periodDays)) ?? profile.periodLength ?? 5);

  const currentStart = cycles.at(-1)?.start ?? profile.lastPeriodStart;
  const variability =
    lengths.length >= 2
      ? {
          min: Math.min(...lengths),
          max: Math.max(...lengths),
          range: Math.max(...lengths) - Math.min(...lengths),
          sd: stdDev(lengths) !== undefined ? round(stdDev(lengths)!, 1) : undefined,
        }
      : undefined;

  if (!currentStart) {
    return { hasData: false, cycles, avgCycle, avgPeriod, variability, basedOn };
  }

  const cycleDay = daysBetween(currentStart, today) + 1;
  let nextPeriod = shiftDay(currentStart, avgCycle);
  let lateBy: number | undefined;
  const until = daysBetween(today, nextPeriod);
  if (until < 0) lateBy = -until;
  // If very late (> one cycle), don't roll predictions forward silently.
  if (lateBy && lateBy > avgCycle) nextPeriod = shiftDay(currentStart, avgCycle);

  const ovulation = shiftDay(nextPeriod, -14);
  const fertileStart = shiftDay(ovulation, -5);
  const fertileEnd = shiftDay(ovulation, 1);

  return {
    hasData: true,
    cycles,
    avgCycle,
    avgPeriod,
    variability,
    currentStart,
    cycleDay,
    phase: phaseForDay(cycleDay, avgCycle, avgPeriod),
    nextPeriod,
    daysUntilNext: Math.max(until, 0),
    lateBy,
    ovulation,
    fertileStart,
    fertileEnd,
    basedOn,
  };
}

export function phaseForDay(cycleDay: number, cycleLength: number, periodLength: number): Phase {
  const ovDay = cycleLength - 14;
  if (cycleDay <= periodLength) return "menstrual";
  if (cycleDay >= ovDay - 1 && cycleDay <= ovDay + 1) return "ovulation";
  if (cycleDay < ovDay - 1) return "follicular";
  return "luteal";
}

export interface DayMarker {
  period?: "logged" | "predicted";
  flow?: string;
  fertile?: boolean;
  ovulation?: boolean;
  cycleDay?: number;
}

/**
 * Build a lookup of calendar markers: logged periods, plus estimated
 * fertile windows and predicted periods for the current and next
 * `projectCycles` cycles.
 */
export function buildMarkers(periods: PeriodLog[], summary: CycleSummary, projectCycles = 3): Map<DayKey, DayMarker> {
  const map = new Map<DayKey, DayMarker>();
  const set = (k: DayKey, patch: DayMarker) => map.set(k, { ...map.get(k), ...patch });

  const sorted = sortPeriods(periods);
  for (const p of sorted) {
    const len = periodLength(p);
    for (let i = 0; i < len; i++) {
      const k = shiftDay(p.start, i);
      set(k, { period: "logged", flow: p.flow[k] });
    }
  }

  // Past cycles: retrospective estimate (next start − 14)
  sorted.forEach((p, i) => {
    const next = sorted[i + 1];
    if (!next) return;
    const ov = shiftDay(next.start, -14);
    for (let d = -5; d <= 1; d++) set(shiftDay(ov, d), { fertile: true });
    set(ov, { ovulation: true });
  });

  if (summary.hasData && summary.currentStart) {
    // Cycle-day numbers for the current cycle
    for (let d = 0; d < summary.avgCycle + (summary.lateBy ?? 0); d++) {
      set(shiftDay(summary.currentStart, d), { cycleDay: d + 1 });
    }
    for (let c = 0; c < projectCycles; c++) {
      const start = shiftDay(summary.currentStart, summary.avgCycle * (c + 1));
      const ov = shiftDay(start, -14);
      for (let d = -5; d <= 1; d++) set(shiftDay(ov, d), { fertile: true });
      set(ov, { ovulation: true });
      if (start > todayKey()) {
        for (let i = 0; i < summary.avgPeriod; i++) {
          const k = shiftDay(start, i);
          if (map.get(k)?.period !== "logged") set(k, { period: "predicted" });
        }
      }
    }
  }
  return map;
}

export function periodOn(periods: PeriodLog[], day: DayKey): PeriodLog | undefined {
  return periods.find((p) => {
    const end = p.end ?? shiftDay(p.start, periodLength(p) - 1);
    return day >= p.start && day <= end;
  });
}
