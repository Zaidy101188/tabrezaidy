/**
 * Week-by-week guide. Sizes are approximate averages (crown–rump up to
 * ~20 weeks, crown–heel after) and every baby develops at their own
 * pace. Content is general education, reviewed for tone, and is not a
 * substitute for advice from a midwife, obstetrician or GP.
 */
export interface PregnancyWeek {
  week: number;
  lengthCm: string;
  development: string[];
  body: string[];
  wellness: string[];
  questions: string[];
}

export const PREGNANCY_WEEKS: PregnancyWeek[] = [
  {
    week: 4,
    lengthCm: "about 0.1",
    development: ["The fertilised egg has implanted in the lining of the uterus.", "The cells that will form the placenta are developing."],
    body: ["A missed period is often the first sign.", "Tiredness and tender breasts are common early on."],
    wellness: ["Rest when you can — early tiredness is very common.", "Make a note of any medicines you take to discuss with a clinician."],
    questions: ["When should I book my first pregnancy appointment?", "Are there supplements I should consider, such as folic acid?"],
  },
  {
    week: 6,
    lengthCm: "about 0.5",
    development: ["Early heart cells have begun to pulse.", "The neural tube, which becomes the brain and spinal cord, is closing."],
    body: ["Nausea can begin around now, at any time of day.", "You may need to pee more often."],
    wellness: ["Small, frequent snacks can make nausea easier for some people.", "Sip water through the day if you can keep it down."],
    questions: ["What can I do if nausea makes it hard to eat or drink?", "Which symptoms mean I should call you sooner?"],
  },
  {
    week: 8,
    lengthCm: "about 1.6",
    development: ["Arm and leg buds are growing, with the beginnings of fingers.", "Facial features are starting to form."],
    body: ["Nausea and tiredness are often at their strongest in these weeks.", "Mood can feel more changeable."],
    wellness: ["Gentle walks and fresh air help some people with energy.", "Let yourself lower expectations on harder days."],
    questions: ["When is my first scan likely to be?", "Who do I contact out of hours?"],
  },
  {
    week: 10,
    lengthCm: "about 3",
    development: ["The major organs have begun to form.", "From around now the embryo is called a fetus."],
    body: ["Your waist may start to feel different.", "Some people notice more visible veins or skin changes."],
    wellness: ["A supportive bra can help with breast tenderness.", "Talk to someone you trust if you're feeling anxious."],
    questions: ["What screening tests are offered, and are they optional?"],
  },
  {
    week: 12,
    lengthCm: "about 5–6",
    development: ["Reflexes are developing; the fetus can move, though you won't feel it yet.", "The kidneys have begun to work."],
    body: ["For many people nausea starts to ease towards the end of the first trimester.", "Many care pathways offer a dating scan around this time."],
    wellness: ["If you're ready, think about who you'd like to tell — there's no right time.", "Keep a list of questions as they come up."],
    questions: ["Can you explain my scan results?", "What does my care plan look like from here?"],
  },
  {
    week: 14,
    lengthCm: "about 8.5",
    development: ["The second trimester begins.", "Fine hair (lanugo) is starting to grow."],
    body: ["Energy often returns a little in the second trimester.", "Some people notice a stuffy nose or bleeding gums."],
    wellness: ["If you enjoy movement, this can be a good time to build a gentle routine — check what's right for you with your clinician."],
    questions: ["What kinds of exercise are suitable for me?"],
  },
  {
    week: 16,
    lengthCm: "about 11.5",
    development: ["Muscles and bones are strengthening.", "The eyes can sense light."],
    body: ["Some people feel first movements (fluttering) between 16 and 24 weeks — later in a first pregnancy is common."],
    wellness: ["Sleeping on your side can feel more comfortable as your bump grows."],
    questions: ["When should I expect to feel movements?"],
  },
  {
    week: 18,
    lengthCm: "about 14",
    development: ["Hearing is developing — your voice may soon be heard.", "Unique fingerprints are forming."],
    body: ["Round ligament pain (a sharp twinge in the lower bump) is common as the uterus grows."],
    wellness: ["A pillow between your knees can ease hip discomfort at night."],
    questions: ["What will the mid-pregnancy scan check?"],
  },
  {
    week: 20,
    lengthCm: "about 25 (head to heel)",
    development: ["Halfway. Swallowing and a sleep–wake pattern are developing.", "A mid-pregnancy anatomy scan is commonly offered between 18 and 21 weeks."],
    body: ["You may notice your bump more clearly now.", "Backache is common as your posture changes."],
    wellness: ["Short, regular rests can help with backache.", "Consider starting your birth preferences notes — no pressure to finish."],
    questions: ["Is there anything I should know from my anatomy scan?", "What classes or resources are available locally?"],
  },
  {
    week: 22,
    lengthCm: "about 27",
    development: ["Senses — touch, taste, hearing — continue to develop.", "Eyebrows and eyelids are visible."],
    body: ["Movements may become more noticeable and regular."],
    wellness: ["Get to know your baby's usual pattern of movement — there's no 'right' number."],
    questions: ["What should I do if movements change?"],
  },
  {
    week: 24,
    lengthCm: "about 30",
    development: ["The lungs are developing the structures needed for breathing.", "The fetus is gaining weight steadily."],
    body: ["Some people are offered a glucose screening test between 24 and 28 weeks.", "Heartburn is common as the uterus pushes upwards."],
    wellness: ["Smaller meals and staying upright after eating can help with heartburn."],
    questions: ["Will I be offered a glucose test?", "What can I take for heartburn safely?"],
  },
  {
    week: 26,
    lengthCm: "about 35",
    development: ["The eyes begin to open around now.", "Responses to sound and touch increase."],
    body: ["Sleep can get harder to settle into. Swelling in feet and ankles is common."],
    wellness: ["Raise your feet when sitting where you can. Wind-down routines can help sleep."],
    questions: ["Which kinds of swelling should I report?"],
  },
  {
    week: 28,
    lengthCm: "about 37",
    development: ["The third trimester begins.", "Brain development is rapid."],
    body: ["Appointments often become more frequent from here.", "Braxton Hicks (practice) tightenings may happen."],
    wellness: ["Start thinking about a hospital or birth bag at a pace that suits you."],
    questions: ["How do I tell Braxton Hicks from labour?", "When should I call the maternity unit?"],
  },
  {
    week: 30,
    lengthCm: "about 40",
    development: ["Fat stores are building under the skin.", "Bone marrow is producing red blood cells."],
    body: ["Breathlessness can increase as space gets tighter."],
    wellness: ["Pace yourself and take breaks — slowing down is not failing."],
    questions: ["What are my options for pain relief in labour?"],
  },
  {
    week: 32,
    lengthCm: "about 42",
    development: ["Practice breathing movements are common.", "Toenails and fingernails have grown."],
    body: ["You might feel more pressure in your pelvis and need to pee more often."],
    wellness: ["Gentle stretches and warm (not hot) baths can ease aches."],
    questions: ["What should I include in my birth plan?"],
  },
  {
    week: 34,
    lengthCm: "about 45",
    development: ["The central nervous system and lungs continue to mature."],
    body: ["Tiredness can return in late pregnancy."],
    wellness: ["Plan support for the early weeks after birth — meals, visitors, rest."],
    questions: ["What happens if my baby is breech?"],
  },
  {
    week: 36,
    lengthCm: "about 47",
    development: ["Many babies settle head-down around now.", "Growth continues, mostly weight gain."],
    body: ["The bump may 'drop' lower, easing breathing but adding pelvic pressure."],
    wellness: ["Keep your maternity notes and bag somewhere easy to grab."],
    questions: ["What are the signs that labour has started?", "What happens if I go past my due date?"],
  },
  {
    week: 38,
    lengthCm: "about 49",
    development: ["From 37 weeks a pregnancy is considered early term.", "Organs are ready for life outside the womb."],
    body: ["Irregular tightenings, a show, or waters breaking can all be early signs — your unit can advise."],
    wellness: ["Rest is productive. Save your energy where you can."],
    questions: ["When exactly should I come in?"],
  },
  {
    week: 40,
    lengthCm: "about 51",
    development: ["Your estimated due date. Only a small proportion of babies arrive on this exact day."],
    body: ["Waiting can feel long. It's normal to feel impatient or anxious."],
    wellness: ["Stay in touch with your care team about next steps."],
    questions: ["What are my options if labour doesn't start on its own?"],
  },
];

export function weekGuide(week: number): PregnancyWeek {
  const sorted = PREGNANCY_WEEKS;
  let match = sorted[0];
  for (const w of sorted) if (w.week <= Math.max(week, 4)) match = w;
  return match;
}

export const DEFAULT_CHECKLIST: { label: string; trimester: 1 | 2 | 3; group: string }[] = [
  { label: "Book first pregnancy appointment", trimester: 1, group: "Appointments" },
  { label: "List current medicines and supplements to review", trimester: 1, group: "Appointments" },
  { label: "Decide who to tell, and when", trimester: 1, group: "Personal" },
  { label: "Read about screening options", trimester: 1, group: "Learning" },
  { label: "Look into antenatal classes", trimester: 2, group: "Birth preparation" },
  { label: "Start birth preferences notes", trimester: 2, group: "Birth preparation" },
  { label: "Check parental leave options", trimester: 2, group: "Practical" },
  { label: "Plan a sleep space for the baby", trimester: 2, group: "Nursery" },
  { label: "Pack a hospital or birth bag", trimester: 3, group: "Hospital bag" },
  { label: "Comfortable clothes and toiletries for you", trimester: 3, group: "Hospital bag" },
  { label: "Baby clothes, nappies and blanket", trimester: 3, group: "Hospital bag" },
  { label: "Install car seat (if using one)", trimester: 3, group: "Practical" },
  { label: "Save maternity unit number in phone", trimester: 3, group: "Birth preparation" },
  { label: "Arrange support for the first weeks", trimester: 3, group: "Personal" },
];
