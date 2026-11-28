import type {
  Appointment,
  CheckIn,
  CommunityThread,
  DemoPersona,
  FeedingLog,
  FertilityLog,
  JournalEntry,
  Journey,
  MenopauseSymptomLog,
  Mood,
  PeriodLog,
  RecoveryCheckIn,
  TrackingKey,
  WellnessState,
  DiaperLog,
  KickSession,
} from "@/types";
import { DEFAULT_CHECKLIST } from "./pregnancy";
import { phaseForDay } from "@/lib/cycle";
import { seeded, shiftDay, todayKey, uid, daysBetween } from "@/lib/utils";
import { MENOPAUSE_TRIGGERS } from "@/lib/constants";

export const STATE_VERSION = 3;

export function baseState(): WellnessState {
  return {
    version: STATE_VERSION,
    onboarded: false,
    isDemo: false,
    journeys: [],
    tracking: ["mood", "energy", "sleep", "symptoms"],
    profile: {
      displayName: "",
      timezone: typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC",
      wellnessGoals: [],
    },
    units: { temperature: "C", volume: "ml", weight: "kg", firstDayOfWeek: 1 },
    appearance: { theme: "system", textSize: "default", reduceMotion: false, contrast: "default", language: "en-GB" },
    notifications: {
      period: true,
      checkIn: true,
      appointments: true,
      medication: false,
      pregnancy: false,
      journal: false,
      wellness: true,
      checkInTime: "20:30",
      quietHours: { enabled: true, start: "22:00", end: "07:30" },
      frequency: "gentle",
      tone: "soft-chime",
      channels: { push: true, email: false },
      lockScreen: "discreet",
    },
    privacy: {
      storage: "session",
      personalization: true,
      assistantUsesLogs: false,
      assistantHistory: true,
      communityShowJourney: false,
      analytics: false,
      privacyScreen: false,
      optionalData: { sexualActivity: false, pregnancyDetails: true, medications: true },
      consentLog: [],
    },
    modules: { medications: true, community: true, assistant: true, kickCounter: true },
    checkIns: [],
    periods: [],
    fertility: [],
    kickSessions: [],
    pregnancyChecklist: DEFAULT_CHECKLIST.map((c) => ({ ...c, id: uid("chk"), done: false })),
    pregnancyJournal: [],
    feedings: [],
    diapers: [],
    recovery: [],
    menopauseLogs: [],
    journal: [],
    appointments: [],
    medications: [],
    medicationLogs: [],
    conversations: [],
    community: { threads: sampleThreads(), blocked: [], reported: [], alias: "Quiet Fern" },
    library: { bookmarks: [], history: [] },
    reminders: [],
  };
}

const PERSONA: Record<DemoPersona, { name: string; journeys: Journey[]; tracking: TrackingKey[] }> = {
  cycle: { name: "Maya", journeys: ["cycle", "mood", "wellness"], tracking: ["mood", "energy", "sleep", "pain", "symptoms", "stress", "exercise", "water"] },
  ttc: { name: "Priya", journeys: ["cycle", "fertility", "ttc"], tracking: ["mood", "energy", "sleep", "symptoms", "stress", "medication"] },
  pregnancy: { name: "Amara", journeys: ["pregnancy", "mood"], tracking: ["mood", "energy", "sleep", "symptoms", "water", "medication"] },
  postpartum: { name: "Sofia", journeys: ["postpartum", "mood"], tracking: ["mood", "energy", "sleep", "pain"] },
  menopause: { name: "Helen", journeys: ["menopause", "wellness", "mood"], tracking: ["mood", "energy", "sleep", "symptoms", "stress", "exercise"] },
};

export const PERSONA_LABELS: Record<DemoPersona, string> = {
  cycle: "Cycle & wellbeing",
  ttc: "Trying to conceive",
  pregnancy: "Pregnancy (week 23)",
  postpartum: "Postpartum (5 weeks)",
  menopause: "Perimenopause",
};

const MOOD_BY_SCORE: Mood[] = ["struggling", "low", "okay", "good", "great"];
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

export function createDemoState(persona: DemoPersona = "cycle"): WellnessState {
  const rnd = seeded(20260 + persona.length * 97);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
  const today = todayKey();
  const meta = PERSONA[persona];
  const s = baseState();

  s.onboarded = true;
  s.isDemo = true;
  s.demoPersona = persona;
  s.journeys = meta.journeys;
  s.tracking = meta.tracking;
  s.profile = {
    ...s.profile,
    displayName: meta.name,
    ageRange: persona === "menopause" ? "45-54" : persona === "cycle" ? "25-34" : "35-44",
    wellnessGoals: persona === "menopause" ? ["Sleep better", "Understand my symptoms"] : ["Understand my patterns", "Feel more rested"],
    cycleLength: 28,
    periodLength: 5,
  };
  s.privacy.consentLog = [{ id: uid("consent"), at: new Date().toISOString(), text: "Demo data loaded. No real personal data is stored." }];

  // ---------- Periods ----------
  const periods: PeriodLog[] = [];
  const addPeriod = (start: string, days: number) => {
    const flow: PeriodLog["flow"] = {};
    const pattern = ["medium", "heavy", "medium", "light", "light", "spotting", "spotting"] as const;
    for (let i = 0; i < days; i++) flow[shiftDay(start, i)] = pattern[Math.min(i, pattern.length - 1)];
    periods.push({ id: uid("per"), start, end: shiftDay(start, days - 1), flow });
  };

  let currentStart: string | undefined;
  if (persona === "cycle" || persona === "ttc") {
    const lengths = [29, 27, 30, 28, 31, 28];
    currentStart = shiftDay(today, persona === "ttc" ? -10 : -12);
    let start = currentStart;
    const starts: string[] = [currentStart];
    for (const L of lengths) {
      start = shiftDay(start, -L);
      starts.unshift(start);
    }
    starts.forEach((st, i) => addPeriod(st, i === starts.length - 1 ? 5 : pick([4, 5, 5, 6])));
  } else if (persona === "menopause") {
    // Irregular cycles typical of perimenopause
    const lengths = [52, 33, 41, 24, 36];
    currentStart = shiftDay(today, -19);
    let start = currentStart;
    const starts = [currentStart];
    for (const L of lengths) {
      start = shiftDay(start, -L);
      starts.unshift(start);
    }
    starts.forEach((st) => addPeriod(st, pick([3, 4, 6, 7])));
    s.profile.menopause = { stage: "perimenopause", lastPeriod: currentStart };
  } else if (persona === "pregnancy") {
    const lmp = shiftDay(today, -(23 * 7 + 3));
    s.profile.pregnancy = { status: "pregnant", lmp };
    let start = lmp;
    addPeriod(lmp, 5);
    for (const L of [28, 29, 27]) {
      start = shiftDay(start, -L);
      addPeriod(start, 5);
    }
  } else if (persona === "postpartum") {
    s.profile.pregnancy = { status: "not-pregnant" };
    s.profile.postpartum = { birthDate: shiftDay(today, -36), feeding: ["breast", "pump", "bottle"], trackDiapers: true };
  }
  s.periods = periods;
  if (currentStart) s.profile.lastPeriodStart = currentStart;

  // ---------- Daily check-ins (90 days) ----------
  const checkIns: CheckIn[] = [];
  const sortedStarts = periods.map((p) => p.start).sort();
  const cycleDayOf = (d: string) => {
    const st = [...sortedStarts].reverse().find((x) => x <= d);
    return st ? daysBetween(st, d) + 1 : undefined;
  };
  for (let i = 89; i >= 0; i--) {
    const date = shiftDay(today, -i);
    if (i > 0 && rnd() < 0.14) continue; // realistic gaps
    let moodBase = 3.6 + (rnd() - 0.5) * 1.4;
    let energy = 3.4 + (rnd() - 0.5) * 1.6;
    let sleep = 3.5 + (rnd() - 0.5) * 1.6;
    let stress = 2.6 + (rnd() - 0.5) * 1.8;
    let pain = rnd() < 0.15 ? 2 : 0;
    const symptoms: string[] = [];

    if (persona === "cycle" || persona === "ttc") {
      const cd = cycleDayOf(date);
      if (cd) {
        const phase = phaseForDay(((cd - 1) % 29) + 1, 29, 5);
        if (phase === "menstrual") {
          energy -= 0.9;
          moodBase -= 0.4;
          pain = cd <= 2 ? 4 + Math.round(rnd() * 3) : 2;
          if (cd <= 2) symptoms.push("Cramps");
          if (rnd() < 0.5) symptoms.push("Fatigue");
          if (rnd() < 0.3) symptoms.push("Back pain");
        } else if (phase === "follicular" || phase === "ovulation") {
          energy += 0.6;
          moodBase += 0.4;
        } else if (cd > 23) {
          moodBase -= 0.6;
          sleep -= 0.4;
          if (rnd() < 0.55) symptoms.push("Bloating");
          if (rnd() < 0.35) symptoms.push("Breast tenderness");
          if (rnd() < 0.3) symptoms.push("Cravings");
          if (rnd() < 0.25) symptoms.push("Acne");
        }
      }
      if (rnd() < 0.07 || (i < 30 && rnd() < 0.08)) symptoms.push("Headache");
    } else if (persona === "pregnancy") {
      energy -= 0.3;
      sleep -= 0.4;
      if (rnd() < 0.4) symptoms.push("Back pain");
      if (rnd() < 0.35) symptoms.push("Heartburn");
      if (rnd() < 0.3) symptoms.push("Trouble sleeping");
      if (i > 60 && rnd() < 0.4) symptoms.push("Nausea");
      if (rnd() < 0.2) symptoms.push("Swelling");
    } else if (persona === "postpartum") {
      if (i > 36) continue;
      energy -= 1;
      sleep -= 1.2;
      moodBase -= 0.3 - (36 - i) * 0.0;
      pain = Math.max(0, Math.round(5 - (36 - i) / 7 + (rnd() - 0.5) * 2));
      if (rnd() < 0.5) symptoms.push("Fatigue");
    } else if (persona === "menopause") {
      sleep -= 0.6;
      if (rnd() < 0.35) symptoms.push("Fatigue");
      if (rnd() < 0.15) symptoms.push("Headache");
      if (rnd() < 0.2) symptoms.push("Anxious");
    }

    const mood = MOOD_BY_SCORE[clamp(Math.round(moodBase), 1, 5) - 1];
    checkIns.push({
      id: uid("ci"),
      date,
      mood,
      energy: clamp(Math.round(energy), 1, 5),
      sleepQuality: clamp(Math.round(sleep), 1, 5),
      sleepHours: Math.round((6 + sleep * 0.45 + (rnd() - 0.5)) * 2) / 2,
      stress: clamp(Math.round(stress), 1, 5),
      pain,
      symptoms: [...new Set(symptoms)],
      exerciseMinutes: rnd() < 0.55 ? pick([15, 20, 30, 30, 45, 60]) : 0,
      waterGlasses: Math.round(4 + rnd() * 5),
      createdAt: new Date(`${date}T20:30:00`).toISOString(),
    });
  }
  s.checkIns = checkIns;

  // ---------- Fertility logs ----------
  if (persona === "ttc" || persona === "cycle") {
    const fert: FertilityLog[] = [];
    const recentStarts = sortedStarts.slice(-3);
    recentStarts.forEach((st, idx) => {
      const nextStart = recentStarts[idx + 1] ?? shiftDay(st, 28);
      const ov = shiftDay(nextStart, -14);
      const len = daysBetween(st, nextStart);
      for (let d = 0; d < len; d++) {
        const date = shiftDay(st, d);
        if (date > today) break;
        if (persona === "cycle" && rnd() < 0.6) continue;
        const rel = daysBetween(ov, date);
        const bbt = 36.3 + (rel > 0 ? 0.35 : 0) + (rnd() - 0.5) * 0.14;
        const mucus = rel < -6 ? (d < 5 ? undefined : "dry") : rel < -3 ? "creamy" : rel <= 0 ? (rel >= -1 ? "egg-white" : "watery") : "sticky";
        fert.push({
          id: uid("fer"),
          date,
          bbt: Math.round(bbt * 100) / 100,
          mucus: mucus as FertilityLog["mucus"],
          ovulationTest: persona === "ttc" && rel >= -3 && rel <= 1 ? (rel === -1 || rel === 0 ? "positive" : "negative") : "not-taken",
          intimacy: persona === "ttc" && rel >= -4 && rel <= 1 && rnd() < 0.5 ? true : undefined,
        });
      }
    });
    s.fertility = fert;
    if (persona === "ttc") s.privacy.optionalData.sexualActivity = true;
  }

  // ---------- Pregnancy ----------
  if (persona === "pregnancy") {
    s.pregnancyChecklist = s.pregnancyChecklist.map((c) => ({ ...c, done: c.trimester === 1 || (c.trimester === 2 && rnd() < 0.4) }));
    s.pregnancyJournal = [
      { id: uid("pj"), date: shiftDay(today, -2), week: 23, cravings: "Cold oranges, always", note: "Felt a proper kick during the work call. Had to pause and smile." },
      { id: uid("pj"), date: shiftDay(today, -16), week: 21, milestone: "Anatomy scan", note: "Everything looked as expected. Relieved." },
      { id: uid("pj"), date: shiftDay(today, -40), week: 17, milestone: "First flutters", note: "Not sure if it was movement or lunch. Decided it was movement." },
    ];
    const kicks: KickSession[] = [];
    for (let i = 6; i >= 1; i--) {
      const st = new Date(`${shiftDay(today, -i)}T19:15:00`);
      kicks.push({ id: uid("kick"), startedAt: st.toISOString(), endedAt: new Date(st.getTime() + (18 + Math.round(rnd() * 25)) * 60000).toISOString(), count: 10 });
    }
    s.kickSessions = kicks;
  }

  // ---------- Postpartum ----------
  if (persona === "postpartum") {
    const feedings: FeedingLog[] = [];
    const diapers: DiaperLog[] = [];
    const now = Date.now();
    for (let h = 72; h > 0; h -= 2.6 + rnd() * 1.2) {
      const at = new Date(now - h * 3600000);
      const kind = rnd() < 0.65 ? "breast" : rnd() < 0.5 ? "pump" : "bottle";
      feedings.push({
        id: uid("feed"),
        at: at.toISOString(),
        kind,
        side: kind === "breast" ? pick(["left", "right", "both"] as const) : undefined,
        minutes: kind !== "bottle" ? 10 + Math.round(rnd() * 20) : undefined,
        amountMl: kind !== "breast" ? 60 + Math.round(rnd() * 6) * 10 : undefined,
      });
      if (rnd() < 0.9) diapers.push({ id: uid("dia"), at: new Date(at.getTime() + 20 * 60000).toISOString(), kind: pick(["wet", "wet", "dirty", "both"] as const) });
    }
    s.feedings = feedings;
    s.diapers = diapers;
    const rec: RecoveryCheckIn[] = [];
    for (let i = 20; i >= 0; i--) {
      if (i > 0 && rnd() < 0.2) continue;
      const wk = (36 - i) / 7;
      rec.push({
        id: uid("rec"),
        date: shiftDay(today, -i),
        bleeding: wk < 3.5 ? "light" : wk < 4.5 ? (rnd() < 0.5 ? "light" : "none") : "none",
        pain: clamp(Math.round(4 - wk * 0.6 + (rnd() - 0.5) * 2), 0, 10),
        mood: MOOD_BY_SCORE[clamp(Math.round(3 + (rnd() - 0.5) * 2), 1, 5) - 1],
        sleepHours: Math.round((4.5 + rnd() * 2) * 2) / 2,
        supportFelt: clamp(Math.round(3.5 + (rnd() - 0.5) * 2), 1, 5),
      });
    }
    s.recovery = rec;
  }

  // ---------- Menopause ----------
  if (persona === "menopause") {
    const logs: MenopauseSymptomLog[] = [];
    for (let i = 89; i >= 0; i--) {
      const date = shiftDay(today, -i);
      if (rnd() < 0.15) continue;
      const add = (symptom: string, p: number, base: number) => {
        if (rnd() < p) logs.push({ id: uid("mlog"), date, symptom, intensity: clamp(Math.round(base + (rnd() - 0.5) * 2), 1, 5), frequency: symptom === "Hot flashes" ? 1 + Math.round(rnd() * 4) : 1, durationMinutes: symptom === "Hot flashes" ? 2 + Math.round(rnd() * 6) : undefined, trigger: rnd() < 0.5 ? pick(MENOPAUSE_TRIGGERS) : undefined });
      };
      add("Hot flashes", 0.55, 3);
      add("Night sweats", 0.4, 3);
      add("Sleep disruption", 0.45, 3);
      add("Brain fog", 0.25, 2.5);
      add("Joint discomfort", 0.2, 2);
      add("Mood changes", 0.2, 2.5);
      add("Anxiety", 0.12, 2.5);
    }
    s.menopauseLogs = logs;
  }

  // ---------- Journal ----------
  const journalByPersona: Record<DemoPersona, Omit<JournalEntry, "id" | "createdAt" | "updatedAt">[]> = {
    cycle: [
      { date: shiftDay(today, -1), title: "A slower morning", body: "Didn't rush this morning and it changed the whole day. Walked to the station instead of the bus. My head felt clearer by lunch.", moodTags: ["good"], symptomTags: [], topics: ["Daily life"], prompt: "What helped you feel more comfortable today?" },
      { date: shiftDay(today, -4), body: "Headache again in the afternoon. Realised I'd had one coffee and almost no water. Noting it to see if it's a pattern.", moodTags: ["okay"], symptomTags: ["Headache"], topics: ["Health"] },
      { date: shiftDay(today, -9), title: "Period day 2", body: "Heat pad and an early night. Cancelled dinner plans and didn't feel guilty about it, which is new.", moodTags: ["low"], symptomTags: ["Cramps", "Fatigue"], topics: ["Health", "Sleep"] },
      { date: shiftDay(today, -15), body: "Bit irritable and bloated. Lots on at work. Talked to J about it on the phone which helped.", moodTags: ["low"], symptomTags: ["Bloating"], topics: ["Stress", "Relationships"], prompt: "What felt different about your day?" },
      { date: shiftDay(today, -22), title: "Good energy", body: "Went to the climbing wall for the first time in months. Felt strong.", moodTags: ["great"], symptomTags: [], topics: ["Daily life"] },
    ],
    ttc: [
      { date: shiftDay(today, -2), body: "Trying not to overthink this cycle. Took a long walk and read instead of checking forums.", moodTags: ["okay"], symptomTags: [], topics: ["Feelings"] },
      { date: shiftDay(today, -12), title: "New cycle", body: "Disappointed but okay. We're going to ask about a referral if nothing changes by spring.", moodTags: ["low"], symptomTags: ["Cramps"], topics: ["Feelings", "Relationships"] },
    ],
    pregnancy: [
      { date: shiftDay(today, -1), body: "Back ache by evening. A pillow between my knees helped me sleep longer.", moodTags: ["okay"], symptomTags: ["Back pain"], topics: ["Sleep", "Health"] },
      { date: shiftDay(today, -6), title: "Started the bag list", body: "Not packing yet, just a list. It made it feel real in a good way.", moodTags: ["good"], symptomTags: [], topics: ["Daily life"] },
    ],
    postpartum: [
      { date: shiftDay(today, -1), body: "Three hours of sleep in a row. Felt like a holiday. Mum came round and did the washing.", moodTags: ["good"], symptomTags: [], topics: ["Sleep", "Relationships"] },
      { date: shiftDay(today, -5), title: "Tearful afternoon", body: "Cried during a feed for no clear reason. Told my midwife at the check, she was kind about it and asked a few questions.", moodTags: ["low"], symptomTags: ["Fatigue"], topics: ["Feelings", "Health"] },
    ],
    menopause: [
      { date: shiftDay(today, -1), body: "Woke at 3am drenched again. Fan helped once I set it up. Coffee after 2pm might not be my friend.", moodTags: ["okay"], symptomTags: ["Night sweats", "Sleep disruption"], topics: ["Sleep"] },
      { date: shiftDay(today, -8), title: "Lost the word mid-sentence", body: "In a meeting. Laughed it off but it rattled me. Writing it down for my appointment.", moodTags: ["low"], symptomTags: ["Brain fog"], topics: ["Health", "Daily life"] },
      { date: shiftDay(today, -20), body: "Strength class twice this week. Knees grumpy but mood noticeably better after.", moodTags: ["good"], symptomTags: ["Joint discomfort"], topics: ["Health"] },
    ],
  };
  const journalSeed = journalByPersona[persona];
  s.journal = journalSeed.map((j) => ({ ...j, id: uid("jr"), createdAt: new Date(`${j.date}T21:00:00`).toISOString(), updatedAt: new Date(`${j.date}T21:00:00`).toISOString() }));

  // ---------- Appointments ----------
  const appts: Appointment[] = [];
  const q = (text: string, asked = false) => ({ id: uid("q"), text, asked });
  if (persona === "cycle" || persona === "ttc") {
    appts.push({ id: uid("apt"), title: "GP check-in", type: "GP / primary care", provider: "Dr. R. Okafor", location: "Riverside Health Centre", date: shiftDay(today, 9), time: "10:20", reminder: "1d", questions: [q("Are my afternoon headaches worth looking into?"), q("Is a 27–31 day range typical for me?")], symptomsToDiscuss: ["Headache", "Cramps"] });
    appts.push({ id: uid("apt"), title: "Sexual health check", type: "Gynaecology", provider: "City Sexual Health Clinic", date: shiftDay(today, -34), time: "15:00", reminder: "none", questions: [q("Routine screening", true)], symptomsToDiscuss: [], notesAfter: "All routine. Results by text within 2 weeks." });
  }
  if (persona === "ttc") appts.push({ id: uid("apt"), title: "Pre-conception review", type: "Fertility", provider: "Dr. L. Mensah", date: shiftDay(today, 21), time: "09:00", reminder: "2d", questions: [q("When would you suggest further tests?")], symptomsToDiscuss: [] });
  if (persona === "pregnancy") {
    appts.push({ id: uid("apt"), title: "Midwife appointment (25 weeks)", type: "Prenatal", provider: "Community midwife team", location: "Maple Children's Centre", date: shiftDay(today, 11), time: "11:30", reminder: "1d", questions: [q("Is the back pain at night something to mention?"), q("When will I be offered the glucose test?")], symptomsToDiscuss: ["Back pain", "Heartburn"] });
    appts.push({ id: uid("apt"), title: "Anatomy scan", type: "Prenatal", provider: "Ultrasound department", date: shiftDay(today, -16), time: "14:10", reminder: "none", questions: [], symptomsToDiscuss: [], notesAfter: "Everything as expected. Next scan only if needed." });
  }
  if (persona === "postpartum") {
    appts.push({ id: uid("apt"), title: "Six-week postnatal check", type: "Postnatal", provider: "Dr. A. Haddad", date: shiftDay(today, 6), time: "09:40", reminder: "1d", questions: [q("Is my energy level typical at this stage?"), q("Who can I talk to about how I've been feeling?")], symptomsToDiscuss: ["Fatigue"] });
  }
  if (persona === "menopause") {
    appts.push({ id: uid("apt"), title: "Menopause clinic", type: "Menopause clinic", provider: "Dr. S. Lindqvist", date: shiftDay(today, 14), time: "13:15", reminder: "2d", questions: [q("What options are there for night sweats, and what are the trade-offs for me?"), q("Should I have a bone health assessment?")], symptomsToDiscuss: ["Hot flashes", "Night sweats", "Brain fog"] });
  }
  s.appointments = appts;

  // ---------- Medications & supplements ----------
  s.medications = [
    { id: uid("med"), name: "Vitamin D", dosage: "1 tablet", kind: "supplement", schedule: "daily", times: ["08:00"], reminders: true, startDate: shiftDay(today, -60), active: true, notes: "With breakfast" },
  ];
  if (persona === "pregnancy" || persona === "ttc") s.medications.push({ id: uid("med"), name: "Pregnancy multivitamin", dosage: "As on label", kind: "supplement", schedule: "daily", times: ["08:00"], reminders: true, startDate: shiftDay(today, -120), active: true });
  s.medicationLogs = [];
  for (let i = 6; i >= 1; i--) {
    for (const m of s.medications) {
      s.medicationLogs.push({ id: uid("ml"), medicationId: m.id, date: shiftDay(today, -i), time: m.times[0], status: rnd() < 0.85 ? "taken" : "skipped", at: new Date(`${shiftDay(today, -i)}T08:05:00`).toISOString() });
    }
  }

  // ---------- Reminders ----------
  s.reminders = [{ id: uid("rem"), date: shiftDay(today, 3), label: persona === "pregnancy" ? "Order maternity pillow" : "Refill vitamin D" }];

  // ---------- Assistant ----------
  s.conversations = [
    {
      id: uid("conv"),
      title: "Bedtime routine ideas",
      createdAt: new Date(`${shiftDay(today, -3)}T22:10:00`).toISOString(),
      messages: [
        { id: uid("m"), role: "user", text: "Help me create a relaxing bedtime routine.", at: new Date(`${shiftDay(today, -3)}T22:10:00`).toISOString() },
        { id: uid("m"), role: "assistant", text: "Here's a gentle 30-minute wind-down you can adapt:\n\n• 30 min before bed — dim the lights and put your phone on charge outside reach.\n• 20 min — a warm shower or a few slow stretches.\n• 10 min — write down anything on your mind, so it's parked for tomorrow.\n• Lights out — try breathing in for 4 and out for 6 for a few rounds.\n\nKeep the same wake-up time most days; consistency tends to help more than any single trick.", at: new Date(`${shiftDay(today, -3)}T22:10:05`).toISOString(), links: [{ label: "Sleep foundations for real life", href: "/app/library/sleep-foundations" }] },
      ],
    },
  ];

  return s;
}

function sampleThreads(): CommunityThread[] {
  const today = todayKey();
  const at = (d: number, h = "12:00") => new Date(`${shiftDay(today, -d)}T${h}:00`).toISOString();
  return [
    {
      id: "t1",
      topic: "perimenopause",
      title: "How did you bring up perimenopause with your GP?",
      body: "I'm 44 and I think a lot of what I'm noticing (sleep, anxiety, irregular periods) could be perimenopause. How did you start the conversation? I'm worried about being brushed off.",
      author: "Sample member",
      anonymous: true,
      at: at(2, "09:12"),
      sample: true,
      replies: [
        { id: "r1", author: "Sample member", anonymous: true, body: "I brought a two-month symptom log and opened with how it was affecting my work. It made the conversation much more concrete.", at: at(2, "11:40") },
        { id: "r2", author: "Sample member", anonymous: true, body: "Writing down my top three questions beforehand helped me not freeze up.", at: at(1, "19:03") },
      ],
    },
    {
      id: "t2",
      topic: "postpartum",
      title: "Small things that helped in the first weeks",
      body: "Collecting tiny, practical things that helped people get through the early weeks. Mine: a water bottle at every feeding spot.",
      author: "Sample member",
      anonymous: false,
      at: at(4, "21:30"),
      sample: true,
      replies: [{ id: "r3", author: "Sample member", anonymous: true, body: "Saying yes when people offered food. And a night light that wasn't too bright.", at: at(3, "07:15") }],
    },
    {
      id: "t3",
      topic: "ttc",
      title: "Staying sane during the two-week wait",
      body: "What do you do to keep your mind busy while you wait? I'm trying not to symptom-spot every day.",
      author: "Sample member",
      anonymous: true,
      at: at(6, "14:05"),
      sample: true,
      replies: [],
    },
    {
      id: "t4",
      topic: "menstrual",
      title: "Heat pads: worth it?",
      body: "Thinking about getting a reusable heat pad for cramps. Any tips on what to look for?",
      author: "Sample member",
      anonymous: false,
      at: at(9, "18:22"),
      sample: true,
      replies: [{ id: "r4", author: "Sample member", anonymous: true, body: "Look for one with a soft cover and an auto-off timer. Mine lives on the sofa now.", at: at(8, "08:50") }],
    },
  ];
}
