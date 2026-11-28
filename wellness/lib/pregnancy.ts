import type { DayKey, Profile } from "@/types";
import { daysBetween, shiftDay, todayKey } from "./utils";

export interface PregnancyStatus {
  lmp: DayKey;
  dueDate: DayKey;
  gestationDays: number;
  week: number;
  day: number;
  trimester: 1 | 2 | 3;
  daysToGo: number;
  progress: number; // 0..1 of 40 weeks
  source: "due-date" | "lmp";
}

/** Gestational age from a user-entered due date (preferred) or LMP (+280 days). */
export function pregnancyStatus(profile: Profile, today: DayKey = todayKey()): PregnancyStatus | undefined {
  const p = profile.pregnancy;
  if (!p || p.status !== "pregnant") return undefined;
  let lmp = p.lmp;
  let dueDate = p.dueDate;
  const source: PregnancyStatus["source"] = dueDate ? "due-date" : "lmp";
  if (dueDate) lmp = shiftDay(dueDate, -280);
  else if (lmp) dueDate = shiftDay(lmp, 280);
  if (!lmp || !dueDate) return undefined;

  const gestationDays = Math.max(0, daysBetween(lmp, today));
  const week = Math.floor(gestationDays / 7);
  const trimester: 1 | 2 | 3 = week < 14 ? 1 : week < 28 ? 2 : 3;
  return {
    lmp,
    dueDate,
    gestationDays,
    week,
    day: gestationDays % 7,
    trimester,
    daysToGo: Math.max(0, daysBetween(today, dueDate)),
    progress: Math.min(1, gestationDays / 280),
    source,
  };
}

export function postpartumWeeks(birthDate?: DayKey, today: DayKey = todayKey()) {
  if (!birthDate) return undefined;
  const days = Math.max(0, daysBetween(birthDate, today));
  return { days, weeks: Math.floor(days / 7), dayOfWeek: days % 7 };
}
