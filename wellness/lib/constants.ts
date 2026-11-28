import {
  Baby,
  BedDouble,
  Brain,
  CalendarHeart,
  Droplet,
  Dumbbell,
  Flower2,
  HeartPulse,
  Leaf,
  type LucideIcon,
  Moon,
  Pill,
  Salad,
  Smile,
  Sparkles,
  Sprout,
  SunMedium,
  Waves,
  Zap,
  Activity,
  GlassWater,
} from "lucide-react";
import type { CommunityTopic, Journey, Mood, TrackingKey, MucusType, Flow } from "@/types";

export const BRAND = {
  name: "Wren",
  tagline: "Every phase of you, supported.",
};

export interface JourneyMeta {
  id: Journey;
  label: string; // onboarding phrasing
  short: string;
  description: string;
  icon: LucideIcon;
  tone: "blush" | "sage" | "lavender" | "sand";
}

export const JOURNEYS: JourneyMeta[] = [
  { id: "cycle", label: "Track my menstrual cycle", short: "Cycle", description: "Periods, phases and patterns over time.", icon: CalendarHeart, tone: "blush" },
  { id: "fertility", label: "Understand my fertility", short: "Fertility awareness", description: "Estimated fertile window, temperature and body signs.", icon: Sprout, tone: "sage" },
  { id: "ttc", label: "Trying to conceive", short: "Trying to conceive", description: "Timing, appointments and support while you try.", icon: Flower2, tone: "lavender" },
  { id: "pregnancy", label: "Currently pregnant", short: "Pregnancy", description: "Week-by-week guide, appointments and checklists.", icon: Baby, tone: "sand" },
  { id: "postpartum", label: "Postpartum support", short: "Postpartum", description: "Recovery, feeding logs and rest — at your pace.", icon: HeartPulse, tone: "blush" },
  { id: "menopause", label: "Track menopause symptoms", short: "Menopause", description: "Perimenopause and menopause symptoms and sleep.", icon: Leaf, tone: "sage" },
  { id: "wellness", label: "Improve my general wellness", short: "General wellness", description: "Sleep, energy, movement and stress.", icon: SunMedium, tone: "sand" },
  { id: "mood", label: "Track mood and energy", short: "Mood & energy", description: "Emotional wellbeing and daily energy.", icon: Sparkles, tone: "lavender" },
];

export const journeyMeta = (j: Journey) => JOURNEYS.find((x) => x.id === j)!;

export const TRACKING: { id: TrackingKey; label: string; icon: LucideIcon }[] = [
  { id: "mood", label: "Mood", icon: Smile },
  { id: "energy", label: "Energy", icon: Zap },
  { id: "sleep", label: "Sleep", icon: BedDouble },
  { id: "pain", label: "Pain", icon: Activity },
  { id: "symptoms", label: "Symptoms", icon: HeartPulse },
  { id: "exercise", label: "Exercise", icon: Dumbbell },
  { id: "nutrition", label: "Nutrition", icon: Salad },
  { id: "stress", label: "Stress", icon: Brain },
  { id: "medication", label: "Medication", icon: Pill },
  { id: "water", label: "Water intake", icon: GlassWater },
];

export const MOODS: { id: Mood; label: string; score: number }[] = [
  { id: "great", label: "Great", score: 5 },
  { id: "good", label: "Good", score: 4 },
  { id: "okay", label: "Okay", score: 3 },
  { id: "low", label: "Low", score: 2 },
  { id: "struggling", label: "Struggling", score: 1 },
];
export const moodScore = (m?: Mood) => MOODS.find((x) => x.id === m)?.score;
export const moodLabel = (m?: Mood) => MOODS.find((x) => x.id === m)?.label ?? "—";

export const CYCLE_SYMPTOMS = [
  "Cramps",
  "Headache",
  "Acne",
  "Bloating",
  "Breast tenderness",
  "Fatigue",
  "Back pain",
  "Appetite changes",
  "Digestive changes",
  "Nausea",
  "Cravings",
  "Trouble sleeping",
];

export const GENERAL_SYMPTOMS = ["Headache", "Fatigue", "Bloating", "Back pain", "Nausea", "Anxious", "Restless", "Dizziness"];

export const PREGNANCY_SYMPTOMS = [
  "Nausea",
  "Fatigue",
  "Heartburn",
  "Back pain",
  "Swelling",
  "Round ligament pain",
  "Trouble sleeping",
  "Headache",
  "Constipation",
  "Braxton Hicks",
];

export const MENOPAUSE_SYMPTOMS = [
  "Hot flashes",
  "Night sweats",
  "Sleep disruption",
  "Mood changes",
  "Anxiety",
  "Brain fog",
  "Fatigue",
  "Joint discomfort",
  "Headaches",
  "Vaginal dryness",
  "Changes in libido",
  "Irregular bleeding",
];

export const MENOPAUSE_TRIGGERS = ["Caffeine", "Alcohol", "Spicy food", "Stress", "Warm room", "Poor sleep", "Exercise", "Not sure"];

export const MUCUS: { id: MucusType; label: string; hint: string }[] = [
  { id: "dry", label: "Dry", hint: "Little or none" },
  { id: "sticky", label: "Sticky", hint: "Tacky, crumbly" },
  { id: "creamy", label: "Creamy", hint: "Lotion-like" },
  { id: "watery", label: "Watery", hint: "Thin, wet" },
  { id: "egg-white", label: "Egg-white", hint: "Clear, stretchy" },
];

export const FLOWS: { id: Flow; label: string; drops: number }[] = [
  { id: "spotting", label: "Spotting", drops: 0 },
  { id: "light", label: "Light", drops: 1 },
  { id: "medium", label: "Medium", drops: 2 },
  { id: "heavy", label: "Heavy", drops: 3 },
];

export const COMMUNITY_TOPICS: { id: CommunityTopic; label: string }[] = [
  { id: "menstrual", label: "Menstrual health" },
  { id: "ttc", label: "Trying to conceive" },
  { id: "pregnancy", label: "Pregnancy" },
  { id: "postpartum", label: "Postpartum" },
  { id: "perimenopause", label: "Perimenopause" },
  { id: "menopause", label: "Menopause" },
  { id: "wellness", label: "General wellness" },
];

export const LIBRARY_CATEGORIES = [
  "Menstrual health",
  "Fertility",
  "Pregnancy",
  "Postpartum",
  "Perimenopause",
  "Menopause",
  "Hormonal health",
  "Mental wellness",
  "Sleep",
  "Nutrition",
  "Exercise",
  "Sexual health",
] as const;
export type LibraryCategory = (typeof LIBRARY_CATEGORIES)[number];

export const PHASE_INFO = {
  menstrual: {
    label: "Menstrual",
    blurb: "Your period. Energy can dip — rest and warmth often help.",
    color: "var(--phase-menstrual)",
  },
  follicular: {
    label: "Follicular",
    blurb: "Oestrogen rises after your period. Many people notice energy building.",
    color: "var(--phase-follicular)",
  },
  ovulation: {
    label: "Ovulation (estimated)",
    blurb: "An egg may be released around now. This is an estimate, not a certainty.",
    color: "var(--phase-ovulation)",
  },
  luteal: {
    label: "Luteal",
    blurb: "Progesterone rises. Some people notice premenstrual changes late in this phase.",
    color: "var(--phase-luteal)",
  },
} as const;
export type Phase = keyof typeof PHASE_INFO;

export const WATER_ICON = Droplet;
export const MOON_ICON = Moon;
export const WAVES_ICON = Waves;
