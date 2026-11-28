/**
 * Wren data model.
 *
 * Every record is a plain, serialisable object with an `id` and ISO
 * date strings, so the shape maps one-to-one onto rows in a future
 * backend (e.g. Supabase tables protected by row-level security).
 * Dates that represent a calendar day use "yyyy-MM-dd" (DayKey) to
 * avoid timezone drift.
 */

export type DayKey = string; // yyyy-MM-dd
export type ISODateTime = string;

export type Journey =
  | "cycle"
  | "fertility"
  | "ttc"
  | "pregnancy"
  | "postpartum"
  | "menopause"
  | "wellness"
  | "mood";

export type TrackingKey =
  | "mood"
  | "energy"
  | "sleep"
  | "pain"
  | "symptoms"
  | "exercise"
  | "nutrition"
  | "stress"
  | "medication"
  | "water";

export type AgeRange = "under-18" | "18-24" | "25-34" | "35-44" | "45-54" | "55-64" | "65+" | "prefer-not";

export interface Profile {
  displayName: string;
  ageRange?: AgeRange;
  pronouns?: string;
  timezone: string;
  wellnessGoals: string[];
  cycleLength?: number; // user-entered typical length
  periodLength?: number;
  lastPeriodStart?: DayKey;
  pregnancy?: {
    status: "not-pregnant" | "pregnant" | "prefer-not";
    lmp?: DayKey; // last menstrual period
    dueDate?: DayKey; // user-entered EDD overrides LMP estimate
  };
  postpartum?: {
    birthDate?: DayKey;
    feeding: ("breast" | "pump" | "bottle")[];
    trackDiapers: boolean;
  };
  menopause?: {
    stage: "perimenopause" | "menopause" | "postmenopause" | "unsure";
    lastPeriod?: DayKey;
  };
}

export interface Units {
  temperature: "C" | "F";
  volume: "ml" | "oz";
  weight: "kg" | "lb";
  firstDayOfWeek: 0 | 1;
}

export type Mood = "great" | "good" | "okay" | "low" | "struggling";
export type Flow = "spotting" | "light" | "medium" | "heavy";

export interface CheckIn {
  id: string;
  date: DayKey;
  mood?: Mood;
  energy?: number; // 1–5
  sleepQuality?: number; // 1–5
  sleepHours?: number;
  stress?: number; // 1–5
  pain?: number; // 0–10
  symptoms: string[];
  exerciseMinutes?: number;
  waterGlasses?: number;
  note?: string;
  createdAt: ISODateTime;
}

export interface PeriodLog {
  id: string;
  start: DayKey;
  end?: DayKey;
  flow: Partial<Record<DayKey, Flow>>;
  notes?: string;
}

export type MucusType = "dry" | "sticky" | "creamy" | "watery" | "egg-white";

export interface FertilityLog {
  id: string;
  date: DayKey;
  bbt?: number; // stored in °C
  mucus?: MucusType;
  ovulationTest?: "negative" | "positive" | "not-taken";
  intimacy?: boolean;
  note?: string;
}

export interface KickSession {
  id: string;
  startedAt: ISODateTime;
  endedAt?: ISODateTime;
  count: number;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  trimester: 1 | 2 | 3;
  group: string;
}

export interface PregnancyJournalEntry {
  id: string;
  date: DayKey;
  week: number;
  cravings?: string;
  milestone?: string;
  note?: string;
}

export interface FeedingLog {
  id: string;
  at: ISODateTime;
  kind: "breast" | "pump" | "bottle";
  side?: "left" | "right" | "both";
  minutes?: number;
  amountMl?: number;
  note?: string;
}

export interface DiaperLog {
  id: string;
  at: ISODateTime;
  kind: "wet" | "dirty" | "both";
}

export interface RecoveryCheckIn {
  id: string;
  date: DayKey;
  bleeding?: "none" | "light" | "moderate" | "heavy";
  pain?: number; // 0–10
  mood?: Mood;
  sleepHours?: number;
  supportFelt?: number; // 1–5
  note?: string;
}

export interface MenopauseSymptomLog {
  id: string;
  date: DayKey;
  symptom: string;
  intensity: number; // 1–5
  frequency?: number; // times that day
  durationMinutes?: number;
  trigger?: string;
  note?: string;
}

export interface JournalEntry {
  id: string;
  date: DayKey;
  title?: string;
  body: string;
  moodTags: Mood[];
  symptomTags: string[];
  topics: string[];
  prompt?: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export type AppointmentType =
  | "GP / primary care"
  | "Gynaecology"
  | "Prenatal"
  | "Postnatal"
  | "Fertility"
  | "Menopause clinic"
  | "Mental health"
  | "Other";

export interface Appointment {
  id: string;
  title: string;
  type: AppointmentType;
  provider?: string;
  location?: string;
  phone?: string;
  date: DayKey;
  time?: string; // HH:mm
  reminder: "none" | "1h" | "1d" | "2d";
  questions: { id: string; text: string; asked: boolean }[];
  symptomsToDiscuss: string[];
  notesAfter?: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage?: string; // free text exactly as the user entered it
  kind: "medication" | "supplement";
  schedule: "daily" | "twice-daily" | "weekly" | "as-needed";
  times: string[]; // HH:mm
  reminders: boolean;
  startDate?: DayKey;
  endDate?: DayKey;
  notes?: string;
  active: boolean;
}

export interface MedicationLog {
  id: string;
  medicationId: string;
  date: DayKey;
  time: string;
  status: "taken" | "skipped" | "snoozed";
  at: ISODateTime;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  at: ISODateTime;
  kind?: "normal" | "emergency" | "boundary";
  links?: { label: string; href: string }[];
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: ISODateTime;
  messages: ChatMessage[];
}

export type CommunityTopic =
  | "menstrual"
  | "ttc"
  | "pregnancy"
  | "postpartum"
  | "perimenopause"
  | "menopause"
  | "wellness";

export interface CommunityReply {
  id: string;
  author: string; // alias, never real name by default
  anonymous: boolean;
  body: string;
  at: ISODateTime;
  mine?: boolean;
}

export interface CommunityThread {
  id: string;
  topic: CommunityTopic;
  title: string;
  body: string;
  author: string;
  anonymous: boolean;
  at: ISODateTime;
  replies: CommunityReply[];
  mine?: boolean;
  sample?: boolean;
}

export interface NotificationPrefs {
  period: boolean;
  checkIn: boolean;
  appointments: boolean;
  medication: boolean;
  pregnancy: boolean;
  journal: boolean;
  wellness: boolean;
  checkInTime: string;
  quietHours: { enabled: boolean; start: string; end: string };
  frequency: "gentle" | "standard" | "minimal";
  tone: "soft-chime" | "bell" | "silent";
  channels: { push: boolean; email: boolean };
  lockScreen: "discreet" | "detailed" | "hidden";
}

export interface PrivacySettings {
  storage: "session" | "device"; // where the prototype keeps data
  personalization: boolean;
  assistantUsesLogs: boolean;
  assistantHistory: boolean;
  communityShowJourney: boolean;
  analytics: boolean; // product analytics (never includes health data)
  privacyScreen: boolean; // blur when tab hidden
  optionalData: {
    sexualActivity: boolean;
    pregnancyDetails: boolean;
    medications: boolean;
  };
  consentLog: { id: string; at: ISODateTime; text: string }[];
}

export interface Appearance {
  theme: "system" | "light" | "dark";
  textSize: "default" | "large" | "xlarge";
  reduceMotion: boolean;
  contrast: "default" | "more";
  language: "en-GB" | "en-US";
}

export interface WellnessState {
  version: number;
  onboarded: boolean;
  isDemo: boolean;
  demoPersona?: DemoPersona;
  journeys: Journey[];
  tracking: TrackingKey[];
  profile: Profile;
  units: Units;
  appearance: Appearance;
  notifications: NotificationPrefs;
  privacy: PrivacySettings;
  modules: { medications: boolean; community: boolean; assistant: boolean; kickCounter: boolean };

  checkIns: CheckIn[];
  periods: PeriodLog[];
  fertility: FertilityLog[];
  kickSessions: KickSession[];
  pregnancyChecklist: ChecklistItem[];
  pregnancyJournal: PregnancyJournalEntry[];
  feedings: FeedingLog[];
  diapers: DiaperLog[];
  recovery: RecoveryCheckIn[];
  menopauseLogs: MenopauseSymptomLog[];
  journal: JournalEntry[];
  appointments: Appointment[];
  medications: Medication[];
  medicationLogs: MedicationLog[];
  conversations: Conversation[];
  community: { threads: CommunityThread[]; blocked: string[]; reported: string[]; alias: string };
  library: { bookmarks: string[]; history: { slug: string; at: ISODateTime }[] };
  reminders: { id: string; date: DayKey; label: string }[];
}

export type DemoPersona = "cycle" | "ttc" | "pregnancy" | "postpartum" | "menopause";
