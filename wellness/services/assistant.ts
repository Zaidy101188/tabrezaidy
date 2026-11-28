import type { ChatMessage, WellnessState } from "@/types";
import { summarizeCycle } from "@/lib/cycle";
import { inRange, symptomCounts } from "@/lib/insights";
import { fmtDay, plural, round, average, uid, todayKey, shiftDay } from "@/lib/utils";
import { moodScore } from "@/lib/constants";
import { pregnancyStatus } from "@/lib/pregnancy";
import { ARTICLES } from "@/data/library";

/**
 * PROTOTYPE wellness assistant — a deterministic, rule-based engine.
 * No language model is called and nothing leaves the device.
 *
 * Production path: send the message to a server route that calls an
 * LLM with a strict system prompt (not a doctor, no diagnosis, no
 * prescribing), with the person's logs included only when they've
 * turned on "Let the assistant use my logs". The safety screen below
 * should ALSO run client-side first in production so emergency
 * guidance never waits on a network response.
 */

export const EMERGENCY_TEXT =
  "If you are in danger or this feels like an emergency, call your local emergency number now (for example 999 in the UK, 911 in the US, 112 in the EU). Don't wait for a reply from this app.";

const EMERGENCY_PATTERNS: { re: RegExp; reason: string }[] = [
  { re: /\b(suicid|kill myself|end my life|want to die|self[- ]?harm|hurt myself|harm (my|the) baby)\b/i, reason: "thoughts of harming yourself or someone else" },
  { re: /\b(chest pain|can'?t breathe|cannot breathe|difficulty breathing|struggling to breathe)\b/i, reason: "chest pain or difficulty breathing" },
  { re: /\b(soak(ing|ed)? (a|through|my)? ?pad|heavy bleeding|bleeding heavily|haemorrhag|hemorrhag|large clots)\b/i, reason: "heavy bleeding" },
  { re: /\b(baby (is )?(not |n'?t )?mov|reduced (fetal |foetal )?movement|stopped moving|movements? (have |has )?(slowed|stopped|changed))\b/i, reason: "a change in your baby's movements" },
  { re: /\b(seizure|having a fit|unconscious|fainted|passed out)\b/i, reason: "a seizure or loss of consciousness" },
  { re: /\b(severe headache).*(vision|blur|swelling)|\b(vision|blur).*(severe headache)\b/i, reason: "a severe headache with vision changes" },
  { re: /\b(overdose|took too many)\b/i, reason: "a possible overdose" },
];

export function screenForEmergency(text: string): string | undefined {
  return EMERGENCY_PATTERNS.find((p) => p.re.test(text))?.reason;
}

const DISCLAIMER = "I'm not a doctor and can't diagnose or treat conditions — I can help you understand information, organise your notes and prepare for appointments.";

export const SUGGESTED_PROMPTS = [
  "Help me understand my cycle.",
  "Summarize my symptoms for my doctor.",
  "What questions should I ask at my next appointment?",
  "Help me create a relaxing bedtime routine.",
  "Explain what perimenopause means.",
];

type Reply = Omit<ChatMessage, "id" | "at" | "role">;

export function respond(input: string, state: WellnessState): Reply {
  const text = input.trim();
  const lower = text.toLowerCase();
  const useLogs = state.privacy.assistantUsesLogs;

  const emergency = screenForEmergency(text);
  if (emergency) {
    return {
      kind: "emergency",
      text: `It sounds like you may be experiencing ${emergency}. ${EMERGENCY_TEXT}\n\nIf it's not an emergency but you're worried, contact your GP, midwife, maternity unit or a local urgent advice line today.${/suicid|kill myself|end my life|want to die|self[- ]?harm|hurt myself/i.test(text) ? "\n\nYou deserve support right now. If you can, reach out to someone you trust, or contact a crisis line in your country — in the UK, Samaritans are available on 116 123, any time." : ""}`,
    };
  }

  if (/\b(prescri|dose|dosage|how much .* take|should i (take|stop)|stop (taking|my)|come off|which (pill|medication|medicine))\b/i.test(lower)) {
    return {
      kind: "boundary",
      text: `I can't recommend, change or stop medicines or doses — that needs someone who knows your health history. Please don't stop or change a medicine without talking to a doctor, nurse or pharmacist first.\n\nWhat I can do: help you write down your questions about it for your next appointment, or add it to your medication list so you have an accurate record to share.`,
      links: [
        { label: "Prepare appointment questions", href: "/app/appointments" },
        { label: "Open medication list", href: "/app/medications" },
      ],
    };
  }

  if (/\b(do i have|diagnos|is it (cancer|endometriosis|pcos)|what'?s wrong with me|am i pregnant)\b/i.test(lower)) {
    return {
      kind: "boundary",
      text: `I'm not able to tell you whether you have a condition — only a clinician who can examine you and run tests can do that. ${useLogs ? "I can summarise what you've logged so you can share it with them." : "If you turn on 'Let the assistant use my logs' in Privacy, I can summarise what you've logged to share with them."}\n\nIf your symptoms are severe, sudden or worrying, please contact a healthcare professional today.`,
      links: [{ label: "Create an appointment summary", href: "/app/appointments" }],
    };
  }

  if (/cycle|period|phase|ovulat/i.test(lower)) {
    const c = summarizeCycle(state.periods, state.profile);
    const personal =
      useLogs && c.hasData
        ? `\n\nFrom what you've logged: you're on estimated day ${c.cycleDay} of your cycle, in the ${c.phase} phase. Your recent cycles average ${c.avgCycle} days${c.variability ? ` (ranging ${c.variability.min}–${c.variability.max})` : ""}, so your next period is estimated around ${fmtDay(c.nextPeriod!, "EEEE d MMMM")}. That's an estimate — real cycles vary.`
        : !useLogs
          ? "\n\n(I'm not reading your logs right now. You can allow that in Privacy → Assistant if you'd like more personal answers.)"
          : "";
    return {
      text: `A menstrual cycle runs from the first day of one period to the day before the next. It has four broad phases:\n\n• Menstrual — your period, usually 2–7 days.\n• Follicular — oestrogen rises and energy often builds.\n• Ovulation — an egg may be released, usually 10–16 days before the next period.\n• Luteal — progesterone rises; some people notice premenstrual changes near the end.${personal}\n\nCycle and fertility estimates can't be used as contraception.`,
      links: [{ label: "Understanding the four phases of your cycle", href: "/app/library/understanding-your-cycle" }],
    };
  }

  if (/summar|symptom|doctor|gp/i.test(lower) && !/question/i.test(lower)) {
    if (!useLogs) {
      return {
        text: `I can put together a summary of your logged symptoms — but I'm currently not allowed to read your logs. You can turn that on in Privacy → Assistant, or create the summary yourself from Appointments → "Generate summary", which never shares anything.`,
        links: [
          { label: "Open privacy settings", href: "/app/privacy" },
          { label: "Appointments", href: "/app/appointments" },
        ],
      };
    }
    const recent = inRange(state.checkIns, 30);
    const counts = symptomCounts(recent).slice(0, 6);
    const mood = average(recent.map((c) => moodScore(c.mood)!).filter(Boolean));
    const sleep = average(recent.map((c) => c.sleepHours!).filter((x) => x !== undefined));
    const lines = counts.length ? counts.map((s) => `• ${s.name}: ${plural(s.days, "day")}`).join("\n") : "• No symptoms logged";
    return {
      text: `Here's a factual summary of the last 30 days (${fmtDay(shiftDay(todayKey(), -29))} – ${fmtDay(todayKey())}):\n\nSymptoms logged\n${lines}\n\n• Check-ins: ${recent.length} of 30 days\n${mood !== undefined ? `• Average mood: ${round(mood, 1)} / 5\n` : ""}${sleep !== undefined ? `• Average sleep: ${round(sleep, 1)} hours\n` : ""}\nThis is a record of what you logged, not a diagnosis. You can generate a printable version from an appointment.`,
      links: [{ label: "Create printable summary", href: "/app/appointments" }],
    };
  }

  if (/question|appointment/i.test(lower)) {
    const next = [...state.appointments].filter((a) => a.date >= todayKey()).sort((a, b) => a.date.localeCompare(b.date))[0];
    const preg = pregnancyStatus(state.profile);
    const base = [
      "What could be causing this, and what else could it be?",
      "Are there any tests you'd recommend, and what would they show?",
      "What are my options, and what are the benefits and risks of each?",
      "What should I look out for, and when should I come back?",
    ];
    if (preg) base.splice(1, 0, `Is there anything I should know for week ${preg.week}?`);
    return {
      text: `${next ? `For your ${next.title.toLowerCase()} on ${fmtDay(next.date, "EEEE d MMMM")}, here` : "Here"} are some questions people often find useful:\n\n${base.map((q) => `• ${q}`).join("\n")}\n\nTips: lead with what matters most to you, say how it affects your daily life, and it's okay to ask for things to be written down.`,
      links: [{ label: next ? "Add questions to this appointment" : "Create an appointment", href: "/app/appointments" }],
    };
  }

  if (/bed|sleep|routine|relax/i.test(lower)) {
    return {
      text: `Here's a gentle 30-minute wind-down you can adapt:\n\n• 30 min before bed — dim the lights and put your phone on charge out of reach.\n• 20 min — a warm shower or a few slow stretches.\n• 10 min — write down anything on your mind, so it's parked for tomorrow.\n• Lights out — try breathing in for 4 and out for 6 for a few rounds.\n\nKeeping a similar wake-up time most days tends to help more than any single trick. If poor sleep goes on for weeks, it's worth talking to a clinician.`,
      links: [{ label: "Sleep foundations for real life", href: "/app/library/sleep-foundations" }],
    };
  }

  if (/perimenopause|menopause|hot flash|night sweat/i.test(lower)) {
    return {
      text: `Perimenopause is the transition before menopause, when hormone levels fluctuate and periods start to change. It often begins in your 40s (sometimes earlier) and can last several years.\n\nCommon experiences include irregular periods, hot flushes, night sweats, sleep changes, mood changes, anxiety, brain fog and joint aches — but everyone's experience is different.\n\nMenopause itself is reached after 12 months without a period. Any bleeding after menopause should always be checked by a clinician.`,
      links: [
        { label: "What is perimenopause?", href: "/app/library/what-is-perimenopause" },
        { label: "Menopause: the basics", href: "/app/library/menopause-basics" },
      ],
    };
  }

  if (/stress|anxi|overwhelm|breath/i.test(lower)) {
    return {
      text: `That sounds hard. A couple of things that can help in the moment:\n\n• Slow breathing — in for 4, out for 6, for about two minutes.\n• Name five things you can see, four you can hear, three you can feel.\n• A short walk or a change of room.\n\nIf anxiety is affecting your daily life, a GP or mental health service can talk through support options. You don't have to manage it alone.`,
      links: [{ label: "When mood feels heavy", href: "/app/library/low-mood-and-anxiety" }],
    };
  }

  if (/note|organi[sz]e/i.test(lower)) {
    return {
      text: `A simple structure that works for many people:\n\n• What happened (symptom, when, how long)\n• How it affected your day (1–5)\n• What helped or didn't\n• Questions to ask\n\nYou can write this in your private journal and tag symptoms, so they're easy to find later.`,
      links: [{ label: "Open journal", href: "/app/journal" }],
    };
  }

  // Library search fallback
  const words = lower.split(/\W+/).filter((w) => w.length > 3);
  const hits = ARTICLES.map((a) => ({ a, score: words.filter((w) => `${a.title} ${a.description} ${a.category}`.toLowerCase().includes(w)).length }))
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, 3);
  if (hits.length) {
    return {
      text: `I found some library reading that might help:\n\n${hits.map((h) => `• ${h.a.title} — ${h.a.description}`).join("\n")}`,
      links: hits.map((h) => ({ label: h.a.title, href: `/app/library/${h.a.slug}` })),
    };
  }

  return {
    text: `I'm a prototype with a limited set of topics. I can help you understand your cycle, summarise your logged symptoms, prepare appointment questions, build a bedtime routine, explain perimenopause, or find something in the library.\n\n${DISCLAIMER}`,
  };
}

export function makeMessage(role: ChatMessage["role"], r: Reply | string): ChatMessage {
  const body = typeof r === "string" ? { text: r } : r;
  return { id: uid("m"), role, at: new Date().toISOString(), ...body };
}
