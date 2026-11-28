import type { CheckIn, WellnessState } from "@/types";
import { average, fmtDay, round, shiftDay, todayKey, plural } from "./utils";
import { moodScore } from "./constants";
import { summarizeCycle } from "./cycle";

/**
 * Plain-language insights from the person's own logs.
 *
 * Rules: describe what was recorded, compare like with like, never
 * diagnose, and never imply that one thing caused another. Where a
 * pattern might be worth discussing, suggest reviewing entries or
 * talking to a healthcare professional.
 */

export type RangeKey = "week" | "month" | "quarter";
export const RANGE_DAYS: Record<RangeKey, number> = { week: 7, month: 30, quarter: 90 };
export const RANGE_LABEL: Record<RangeKey, string> = { week: "Last 7 days", month: "Last 30 days", quarter: "Last 90 days" };

export function inRange<T extends { date: string }>(items: T[], days: number, offset = 0) {
  const end = shiftDay(todayKey(), -offset);
  const start = shiftDay(end, -(days - 1));
  return items.filter((x) => x.date >= start && x.date <= end);
}

export interface DayPoint {
  date: string;
  label: string;
  mood?: number;
  energy?: number;
  sleep?: number;
  sleepHours?: number;
  stress?: number;
  pain?: number;
  exercise?: number;
}

export function series(checkIns: CheckIn[], days: number): DayPoint[] {
  const byDate = new Map(checkIns.map((c) => [c.date, c]));
  const out: DayPoint[] = [];
  const today = todayKey();
  for (let i = days - 1; i >= 0; i--) {
    const d = shiftDay(today, -i);
    const c = byDate.get(d);
    out.push({
      date: d,
      label: fmtDay(d, days > 31 ? "d MMM" : "EEE d"),
      mood: moodScore(c?.mood),
      energy: c?.energy,
      sleep: c?.sleepQuality,
      sleepHours: c?.sleepHours,
      stress: c?.stress,
      pain: c?.pain,
      exercise: c?.exerciseMinutes,
    });
  }
  return out;
}

/** Weekly buckets for the quarterly view so charts stay readable. */
export function weekly(points: DayPoint[]): DayPoint[] {
  const out: DayPoint[] = [];
  for (let i = 0; i < points.length; i += 7) {
    const chunk = points.slice(i, i + 7);
    const avg = (k: keyof DayPoint) => {
      const a = average(chunk.map((p) => p[k] as number).filter((v) => v !== undefined));
      return a === undefined ? undefined : round(a, 1);
    };
    out.push({
      date: chunk[0].date,
      label: `w/c ${fmtDay(chunk[0].date)}`,
      mood: avg("mood"),
      energy: avg("energy"),
      sleep: avg("sleep"),
      sleepHours: avg("sleepHours"),
      stress: avg("stress"),
      pain: avg("pain"),
      exercise: chunk.reduce((n, p) => n + (p.exercise ?? 0), 0),
    });
  }
  return out;
}

export function symptomCounts(checkIns: CheckIn[]) {
  const m = new Map<string, number>();
  for (const c of checkIns) for (const s of c.symptoms) m.set(s, (m.get(s) ?? 0) + 1);
  return [...m.entries()].map(([name, days]) => ({ name, days })).sort((a, b) => b.days - a.days);
}

export interface Insight {
  id: string;
  title: string;
  text: string;
  kind: "pattern" | "trend" | "consistency" | "cycle" | "review";
}

export function buildInsights(state: WellnessState, range: RangeKey): Insight[] {
  const days = RANGE_DAYS[range];
  const now = inRange(state.checkIns, days);
  const prev = inRange(state.checkIns, days, days);
  const out: Insight[] = [];
  const period = range === "week" ? "this week" : range === "month" ? "in the last 30 days" : "in the last 90 days";

  if (!now.length) return out;

  out.push({
    id: "consistency",
    kind: "consistency",
    title: "Check-in consistency",
    text: `You checked in on ${now.length} of the last ${days} days. Every entry helps the picture get clearer — gaps are completely fine.`,
  });

  const counts = symptomCounts(now);
  const top = counts[0];
  const headache = counts.find((c) => c.name === "Headache");
  if (headache && headache.days >= 3) {
    out.push({
      id: "headache",
      kind: "review",
      title: "Headaches logged",
      text: `You logged headaches on ${plural(headache.days, "day")} ${period}. You may want to review your entries or discuss this pattern with a healthcare professional.`,
    });
  } else if (top && top.days >= 3) {
    out.push({ id: "top-symptom", kind: "pattern", title: "Most-logged symptom", text: `${top.name} was your most-logged symptom ${period}, on ${plural(top.days, "day")}.` });
  }

  const moodNow = average(now.map((c) => moodScore(c.mood)!).filter(Boolean));
  const moodPrev = average(prev.map((c) => moodScore(c.mood)!).filter(Boolean));
  if (moodNow !== undefined && moodPrev !== undefined && prev.length >= Math.min(4, days / 2)) {
    const d = moodNow - moodPrev;
    const dir = Math.abs(d) < 0.2 ? "about the same as" : d > 0 ? "a little higher than" : "a little lower than";
    out.push({ id: "mood-trend", kind: "trend", title: "Mood compared with the previous period", text: `Your average mood ${period} was ${dir} the ${days} days before. Mood naturally moves around — this is a snapshot, not a score.` });
  }

  const hours = average(now.map((c) => c.sleepHours!).filter((x) => x !== undefined));
  if (hours !== undefined) {
    out.push({ id: "sleep", kind: "trend", title: "Sleep", text: `You logged an average of ${round(hours, 1)} hours of sleep a night ${period}.` });
  }

  // Co-occurrence, explicitly framed as non-causal
  const short = now.filter((c) => (c.sleepHours ?? 99) < 6.5 && c.energy !== undefined);
  const rested = now.filter((c) => (c.sleepHours ?? 0) >= 7 && c.energy !== undefined);
  if (short.length >= 3 && rested.length >= 3) {
    const eS = average(short.map((c) => c.energy!))!;
    const eR = average(rested.map((c) => c.energy!))!;
    if (eR - eS >= 0.4) {
      out.push({
        id: "sleep-energy",
        kind: "pattern",
        title: "Sleep and energy appeared together",
        text: `On days after shorter sleep (under 6.5 hours), the energy you logged averaged ${round(eS, 1)} out of 5, compared with ${round(eR, 1)} after 7+ hours. This shows the two appeared together in your logs — not that one caused the other.`,
      });
    }
  }

  if (state.journeys.some((j) => j === "cycle" || j === "fertility" || j === "ttc")) {
    const c = summarizeCycle(state.periods, state.profile);
    if (c.variability) {
      const n = c.cycles.filter((x) => x.length).slice(-6).length;
      out.push({
        id: "cycle-range",
        kind: "cycle",
        title: "Cycle length",
        text: `Your last ${n} complete cycles ranged from ${c.variability.min} to ${c.variability.max} days, averaging ${c.avgCycle}. Some variation from cycle to cycle is common.`,
      });
    }
  }

  if (state.journeys.includes("menopause")) {
    const logs = state.menopauseLogs.filter((l) => l.date >= shiftDay(todayKey(), -(days - 1)));
    const hf = logs.filter((l) => l.symptom === "Hot flashes");
    if (hf.length) {
      const triggers = new Map<string, number>();
      logs.forEach((l) => l.trigger && l.trigger !== "Not sure" && triggers.set(l.trigger, (triggers.get(l.trigger) ?? 0) + 1));
      const t = [...triggers.entries()].sort((a, b) => b[1] - a[1])[0];
      out.push({
        id: "hot-flashes",
        kind: "pattern",
        title: "Hot flashes",
        text: `You logged hot flashes on ${plural(new Set(hf.map((l) => l.date)).size, "day")} ${period}.${t ? ` "${t[0]}" was the possible trigger you noted most often — you might like to keep an eye on it, though this doesn't confirm a link.` : ""}`,
      });
    }
  }

  return out;
}
