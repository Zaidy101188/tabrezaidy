import type { Journey, WellnessState } from "@/types";
import { summarizeCycle } from "./cycle";
import { pregnancyStatus, postpartumWeeks } from "./pregnancy";
import { weekGuide } from "@/data/pregnancy";
import { todayKey, shiftDay } from "./utils";
import type { LibraryCategory } from "./constants";

/**
 * Personalisation engine (rule-based, runs entirely on-device).
 *
 * Given the person's chosen journeys and recent logs, it decides
 * which dashboard modules to show, in what order, and which gentle
 * recommendations to surface. When personalisation is switched off
 * in Privacy, a neutral default layout is used and logs are not read.
 */

export type OverviewKind = "pregnancy" | "postpartum" | "menopause" | "cycle" | "wellness";

export function overviewOrder(state: WellnessState): OverviewKind[] {
  const j = new Set<Journey>(state.journeys);
  const out: OverviewKind[] = [];
  if (j.has("pregnancy")) out.push("pregnancy");
  if (j.has("postpartum")) out.push("postpartum");
  if (j.has("menopause")) out.push("menopause");
  if ((j.has("cycle") || j.has("fertility") || j.has("ttc")) && !j.has("pregnancy")) out.push("cycle");
  if (j.has("wellness") || j.has("mood") || out.length === 0) out.push("wellness");
  return out;
}

export interface ModuleLink {
  id: string;
  label: string;
  href: string;
  description: string;
  journeys: Journey[] | "all";
}

export const MODULES: ModuleLink[] = [
  { id: "cycle", label: "Cycle", href: "/app/cycle", description: "Phases, history and period logging", journeys: ["cycle", "fertility", "ttc"] },
  { id: "calendar", label: "Calendar", href: "/app/calendar", description: "Periods, estimates and logged days", journeys: ["cycle", "fertility", "ttc", "menopause"] },
  { id: "fertility", label: "Fertility", href: "/app/fertility", description: "Fertile window, BBT and body signs", journeys: ["fertility", "ttc"] },
  { id: "pregnancy", label: "Pregnancy", href: "/app/pregnancy", description: "Week-by-week guide and checklists", journeys: ["pregnancy"] },
  { id: "postpartum", label: "Postpartum", href: "/app/postpartum", description: "Recovery, feeding and rest", journeys: ["postpartum"] },
  { id: "menopause", label: "Menopause", href: "/app/menopause", description: "Symptoms, triggers and sleep", journeys: ["menopause"] },
  { id: "check-in", label: "Daily check-in", href: "/app/check-in", description: "Mood, energy, sleep and symptoms", journeys: "all" },
  { id: "appointments", label: "Appointments", href: "/app/appointments", description: "Prepare, remember and summarise", journeys: "all" },
  { id: "medications", label: "Medications", href: "/app/medications", description: "Your list and reminders", journeys: "all" },
  { id: "library", label: "Library", href: "/app/library", description: "Science-informed reading", journeys: "all" },
  { id: "assistant", label: "Assistant", href: "/app/assistant", description: "Understand, summarise, prepare", journeys: "all" },
  { id: "community", label: "Community", href: "/app/community", description: "Topic-based, moderated support", journeys: "all" },
];

export function isModuleActive(m: ModuleLink, state: WellnessState) {
  if (m.id === "medications" && !state.modules.medications) return false;
  if (m.id === "community" && !state.modules.community) return false;
  if (m.id === "assistant" && !state.modules.assistant) return false;
  return m.journeys === "all" || m.journeys.some((j) => state.journeys.includes(j));
}

export function libraryCategoriesFor(journeys: Journey[]): LibraryCategory[] {
  const map: Record<Journey, LibraryCategory[]> = {
    cycle: ["Menstrual health", "Hormonal health"],
    fertility: ["Fertility"],
    ttc: ["Fertility"],
    pregnancy: ["Pregnancy"],
    postpartum: ["Postpartum", "Mental wellness"],
    menopause: ["Perimenopause", "Menopause"],
    wellness: ["Sleep", "Nutrition", "Exercise"],
    mood: ["Mental wellness"],
  };
  return [...new Set(journeys.flatMap((j) => map[j]))];
}

export interface Recommendation {
  id: string;
  kind: "movement" | "rest" | "breathing" | "hydration" | "learn" | "sleep" | "connect";
  title: string;
  body: string;
  minutes?: number;
  href?: string;
  action?: "breathing";
  reason?: string;
}

export function recommendations(state: WellnessState): Recommendation[] {
  const recs: Recommendation[] = [];
  const today = todayKey();
  const personal = state.privacy.personalization;
  const latest = personal ? [...state.checkIns].sort((a, b) => b.date.localeCompare(a.date)).find((c) => c.date >= shiftDay(today, -1)) : undefined;
  const j = state.journeys;

  if (latest && ((latest.sleepQuality ?? 5) <= 2 || (latest.sleepHours ?? 8) < 6)) {
    recs.push({ id: "rest", kind: "rest", title: "Make room for rest", body: "You logged a short or restless night. A slower pace, a short rest after lunch, or an earlier wind-down are all reasonable today.", minutes: 10, reason: "Based on last night's sleep" });
  }
  if (latest && (latest.stress ?? 0) >= 4) {
    recs.push({ id: "breath", kind: "breathing", title: "Two minutes of slow breathing", body: "Breathe in for 4, out for 6. A longer out-breath can help your body settle.", minutes: 2, action: "breathing", reason: "You noted higher stress" });
  }

  if (personal && (j.includes("cycle") || j.includes("fertility") || j.includes("ttc"))) {
    const c = summarizeCycle(state.periods, state.profile, today);
    if (c.phase === "menstrual" || (latest?.pain ?? 0) >= 4) {
      recs.push({ id: "warmth", kind: "movement", title: "Warmth and gentle stretching", body: "A heat pad, a warm drink and a few slow stretches help many people on period days.", minutes: 10, href: "/app/library/period-pain-what-helps", reason: c.phase === "menstrual" ? "You're in your estimated menstrual phase" : "You logged pain" });
    } else if (c.phase === "follicular" && (latest?.energy ?? 3) >= 3) {
      recs.push({ id: "move", kind: "movement", title: "Movement you enjoy", body: "If your energy feels good, this could be a nice day for a walk, a class or something new. Go at your own pace.", minutes: 30, reason: "Energy often builds in the follicular phase" });
    } else if (c.phase === "luteal") {
      recs.push({ id: "luteal", kind: "sleep", title: "A softer evening", body: "Some people find late-cycle days call for more rest and regular meals. Notice what feels supportive for you.", minutes: 15, reason: "You're in your estimated luteal phase" });
    }
  }

  if (j.includes("pregnancy")) {
    const p = pregnancyStatus(state.profile, today);
    if (p) {
      const g = weekGuide(p.week);
      recs.push({ id: "preg", kind: "learn", title: `Week ${p.week}: a gentle suggestion`, body: g.wellness[0], href: "/app/pregnancy", reason: "From your weekly guide" });
    }
  }
  if (j.includes("postpartum")) {
    const pp = postpartumWeeks(state.profile.postpartum?.birthDate, today);
    recs.push({ id: "pp-rest", kind: "connect", title: "Ask for one small thing", body: "A meal, a load of washing, an hour to sleep. Accepting help is part of recovery.", reason: pp ? `${pp.weeks} weeks since birth` : undefined });
  }
  if (j.includes("menopause") && personal) {
    const recent = state.menopauseLogs.filter((l) => l.date >= shiftDay(today, -3) && (l.symptom === "Night sweats" || l.symptom === "Hot flashes"));
    if (recent.length) recs.push({ id: "cool", kind: "sleep", title: "Keep your bedroom cool", body: "Layers, breathable bedding and a fan within reach can make night sweats easier to manage.", href: "/app/library/sleep-foundations", reason: "You logged hot flashes or night sweats recently" });
  }

  if (personal && state.tracking.includes("water") && latest && (latest.waterGlasses ?? 8) < 6) {
    recs.push({ id: "water", kind: "hydration", title: "A glass of water nearby", body: "Keeping a glass within reach makes it easier to sip through the day.", reason: "Based on today's water log" });
  }

  if (recs.length < 4) recs.push({ id: "breath-default", kind: "breathing", title: "Two-minute breathing reset", body: "A short pause with slow breathing — useful any time of day.", minutes: 2, action: "breathing" });
  if (recs.length < 4) {
    const cat = libraryCategoriesFor(j)[0];
    recs.push({ id: "learn", kind: "learn", title: "Something to read", body: cat ? `A short read from ${cat} picked for your journey.` : "A short read from the library.", href: "/app/library", minutes: 4 });
  }
  if (recs.length < 4) recs.push({ id: "sleep", kind: "sleep", title: "A consistent wind-down", body: "Try dimming lights 30 minutes before bed tonight.", href: "/app/library/sleep-foundations" });

  return dedupe(recs).slice(0, 4);
}

function dedupe(r: Recommendation[]) {
  const seen = new Set<string>();
  return r.filter((x) => (seen.has(x.kind) && x.kind === "breathing" ? false : (seen.add(x.kind), true)));
}
