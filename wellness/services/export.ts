import type { Appointment, JournalEntry, WellnessState } from "@/types";
import { downloadFile, fmtDay, plural, round, average, shiftDay, todayKey } from "@/lib/utils";
import { moodLabel, moodScore } from "@/lib/constants";

/** Full export as JSON (machine-readable, re-importable in future). */
export function exportAllJSON(state: WellnessState) {
  const { conversations, ...rest } = state;
  const data = { exportedAt: new Date().toISOString(), app: "Wren (prototype)", ...rest, conversations: state.privacy.assistantHistory ? conversations : [] };
  downloadFile(`wren-export-${todayKey()}.json`, JSON.stringify(data, null, 2), "application/json");
}

/** Daily check-ins as CSV — opens in any spreadsheet app. */
export function exportCheckInsCSV(state: WellnessState) {
  const header = ["date", "mood", "energy_1_5", "sleep_quality_1_5", "sleep_hours", "stress_1_5", "pain_0_10", "symptoms", "exercise_min", "water_glasses", "note"];
  const esc = (v: unknown) => {
    const s = v === undefined || v === null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = [...state.checkIns]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((c) => [c.date, c.mood, c.energy, c.sleepQuality, c.sleepHours, c.stress, c.pain, c.symptoms.join("; "), c.exerciseMinutes, c.waterGlasses, c.note].map(esc).join(","));
  downloadFile(`wren-check-ins-${todayKey()}.csv`, [header.join(","), ...rows].join("\n"), "text/csv");
}

export function exportJournal(entries: JournalEntry[]) {
  const md = [...entries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((e) => {
      const tags = [...e.moodTags.map(moodLabel), ...e.symptomTags, ...e.topics].join(", ");
      return `## ${fmtDay(e.date, "EEEE d MMMM yyyy")}${e.title ? ` — ${e.title}` : ""}\n${e.prompt ? `_Prompt: ${e.prompt}_\n\n` : ""}${e.body}\n${tags ? `\nTags: ${tags}\n` : ""}`;
    })
    .join("\n---\n\n");
  downloadFile(`wren-journal-${todayKey()}.md`, `# My Wren journal\n\nExported ${fmtDay(todayKey(), "d MMMM yyyy")}. Private — shared only if you choose to.\n\n${md}`, "text/markdown");
}

export interface AppointmentSummary {
  from: string;
  to: string;
  symptoms: { name: string; days: number; avgPain?: number; notes: string[] }[];
  checkIns: number;
  avgMood?: number;
  avgSleep?: number;
  avgStress?: number;
  menopause: { name: string; days: number; avgIntensity: number }[];
  questions: string[];
  notes: string[];
}

/** Factual summary of logged data. Contains no diagnosis or interpretation. */
export function buildAppointmentSummary(state: WellnessState, appt: Appointment, days = 60): AppointmentSummary {
  const to = todayKey();
  const from = shiftDay(to, -(days - 1));
  const ci = state.checkIns.filter((c) => c.date >= from && c.date <= to);
  const focus = appt.symptomsToDiscuss;

  const symMap = new Map<string, { days: number; pains: number[] }>();
  for (const c of ci)
    for (const s of c.symptoms) {
      if (focus.length && !focus.includes(s)) continue;
      const v = symMap.get(s) ?? { days: 0, pains: [] };
      v.days++;
      if (c.pain) v.pains.push(c.pain);
      symMap.set(s, v);
    }
  const journalNotes = state.journal.filter((j) => j.date >= from && j.symptomTags.some((t) => !focus.length || focus.includes(t)));

  const meno = new Map<string, { dates: Set<string>; ints: number[] }>();
  state.menopauseLogs
    .filter((l) => l.date >= from && (!focus.length || focus.includes(l.symptom)))
    .forEach((l) => {
      const v = meno.get(l.symptom) ?? { dates: new Set(), ints: [] };
      v.dates.add(l.date);
      v.ints.push(l.intensity);
      meno.set(l.symptom, v);
    });

  return {
    from,
    to,
    checkIns: ci.length,
    avgMood: round(average(ci.map((c) => moodScore(c.mood)!).filter(Boolean)) ?? NaN, 1) || undefined,
    avgSleep: round(average(ci.map((c) => c.sleepHours!).filter((x) => x !== undefined)) ?? NaN, 1) || undefined,
    avgStress: round(average(ci.map((c) => c.stress!).filter((x) => x !== undefined)) ?? NaN, 1) || undefined,
    symptoms: [...symMap.entries()]
      .map(([name, v]) => ({
        name,
        days: v.days,
        avgPain: v.pains.length ? round(average(v.pains)!, 1) : undefined,
        notes: journalNotes.filter((j) => j.symptomTags.includes(name)).map((j) => `${fmtDay(j.date)}: ${j.body}`),
      }))
      .sort((a, b) => b.days - a.days),
    menopause: [...meno.entries()].map(([name, v]) => ({ name, days: v.dates.size, avgIntensity: round(average(v.ints)!, 1) })).sort((a, b) => b.days - a.days),
    questions: appt.questions.map((q) => q.text),
    notes: journalNotes.slice(0, 5).map((j) => `${fmtDay(j.date)}: ${j.body}`),
  };
}

export function summaryAsText(appt: Appointment, s: AppointmentSummary) {
  const lines = [
    `HEALTH SUMMARY — prepared by me for ${appt.title}`,
    `${appt.provider ?? ""}${appt.provider ? " · " : ""}${fmtDay(appt.date, "EEEE d MMMM yyyy")}${appt.time ? ` at ${appt.time}` : ""}`,
    `Period covered: ${fmtDay(s.from, "d MMM yyyy")} – ${fmtDay(s.to, "d MMM yyyy")} (${s.checkIns} daily check-ins)`,
    "",
    "SYMPTOMS LOGGED",
    ...(s.symptoms.length ? s.symptoms.map((x) => `- ${x.name}: ${plural(x.days, "day")}${x.avgPain ? `, average pain on those days ${x.avgPain}/10` : ""}`) : ["- None recorded for the selected symptoms"]),
    ...(s.menopause.length ? ["", "MENOPAUSE SYMPTOMS", ...s.menopause.map((m) => `- ${m.name}: ${plural(m.days, "day")}, average intensity ${m.avgIntensity}/5`)] : []),
    "",
    "GENERAL",
    s.avgMood ? `- Average mood: ${s.avgMood}/5` : "",
    s.avgSleep ? `- Average sleep: ${s.avgSleep} hours` : "",
    s.avgStress ? `- Average stress: ${s.avgStress}/5` : "",
    "",
    "MY QUESTIONS",
    ...(s.questions.length ? s.questions.map((q, i) => `${i + 1}. ${q}`) : ["- None added"]),
    ...(s.notes.length ? ["", "MY NOTES", ...s.notes.map((n) => `- ${n}`)] : []),
    "",
    "This summary lists self-reported entries only. It is not a diagnosis.",
  ];
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}
