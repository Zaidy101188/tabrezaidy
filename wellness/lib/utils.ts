import { clsx, type ClassValue } from "clsx";
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import type { DayKey } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function uid(prefix = "id"): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rand}`;
}

export const toDayKey = (d: Date): DayKey => format(d, "yyyy-MM-dd");
export const fromDayKey = (k: DayKey): Date => parseISO(k);
export const todayKey = (): DayKey => toDayKey(new Date());
export const shiftDay = (k: DayKey, n: number): DayKey => toDayKey(addDays(fromDayKey(k), n));
export const daysBetween = (a: DayKey, b: DayKey) => differenceInCalendarDays(fromDayKey(b), fromDayKey(a));

export function fmtDay(k: DayKey, pattern = "d MMM") {
  return format(fromDayKey(k), pattern);
}

export function relativeDay(k: DayKey): string {
  const d = daysBetween(todayKey(), k);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  if (d > 1 && d < 7) return `In ${d} days`;
  if (d < -1 && d > -7) return `${-d} days ago`;
  return fmtDay(k, "EEE d MMM");
}

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return "Good evening";
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export function average(values: number[]): number | undefined {
  const v = values.filter((x) => Number.isFinite(x));
  if (!v.length) return undefined;
  return v.reduce((a, b) => a + b, 0) / v.length;
}

export function stdDev(values: number[]): number | undefined {
  const m = average(values);
  if (m === undefined || values.length < 2) return undefined;
  return Math.sqrt(values.reduce((a, b) => a + (b - m) ** 2, 0) / (values.length - 1));
}

export const round = (n: number, dp = 1) => Math.round(n * 10 ** dp) / 10 ** dp;

export const cToF = (c: number) => (c * 9) / 5 + 32;
export const fToC = (f: number) => ((f - 32) * 5) / 9;
export const mlToOz = (ml: number) => ml / 29.5735;
export const ozToMl = (oz: number) => oz * 29.5735;

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

export function downloadFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Deterministic pseudo-random generator so demo data is stable per seed. */
export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
