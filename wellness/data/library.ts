import type { LibraryCategory } from "@/lib/constants";

export interface Article {
  slug: string;
  title: string;
  description: string;
  category: LibraryCategory;
  tone: "blush" | "sage" | "lavender" | "sand";
  motif: "wave" | "circle" | "leaf" | "arc" | "dots" | "moon";
  sections: { heading: string; body: string[] }[];
  seekCare?: string;
}

/**
 * Educational content written for the prototype. Before release every
 * article should be reviewed by qualified clinicians and carry a
 * named reviewer and review date.
 */
export const ARTICLES: Article[] = [
  {
    slug: "understanding-your-cycle",
    title: "Understanding the four phases of your cycle",
    description: "What happens across menstrual, follicular, ovulatory and luteal phases — and why no two cycles are identical.",
    category: "Menstrual health",
    tone: "blush",
    motif: "circle",
    sections: [
      { heading: "A cycle is more than a period", body: ["A menstrual cycle runs from the first day of one period to the day before the next. Typical adult cycles are somewhere between 21 and 35 days, and it's normal for yours to vary a little from month to month.", "Hormones — mainly oestrogen and progesterone — rise and fall across the cycle. Many people notice their energy, mood, sleep or appetite shift along with them, while others notice very little. Both are normal."] },
      { heading: "The four phases", body: ["Menstrual: the lining of the uterus sheds. Periods usually last between 2 and 7 days.", "Follicular: overlapping with your period and the days after it, oestrogen rises as follicles in the ovaries develop.", "Ovulation: an egg is released, usually around 10–16 days before the next period. The exact day varies and can't be confirmed from dates alone.", "Luteal: progesterone rises. If pregnancy doesn't happen, hormone levels fall and the next period begins."] },
      { heading: "Why tracking helps", body: ["Logging over a few months can help you notice your own patterns — and gives you something concrete to share with a clinician if something changes."] },
    ],
    seekCare: "Talk to a healthcare professional if your periods suddenly change, stop for three months or more (and you're not pregnant), are very heavy, or come with pain that stops you doing everyday things.",
  },
  {
    slug: "period-pain-what-helps",
    title: "Period pain: what's common and what helps",
    description: "Practical comfort measures for cramps, and the signs that pain deserves a conversation with a clinician.",
    category: "Menstrual health",
    tone: "blush",
    motif: "wave",
    sections: [
      { heading: "Why cramps happen", body: ["During your period the uterus contracts to shed its lining. Chemicals called prostaglandins drive these contractions, and higher levels are linked to stronger cramps."] },
      { heading: "Comfort measures people find helpful", body: ["Warmth — a heat pad or warm bath — is one of the most consistently helpful options.", "Gentle movement such as walking or stretching helps some people.", "Rest, hydration and a slower pace on the heaviest days are all reasonable choices.", "A pharmacist or doctor can advise on pain relief that is suitable for you."] },
    ],
    seekCare: "Pain that's severe, getting worse over time, stops you from working or studying, or comes with pain during sex or very heavy bleeding is worth discussing with a clinician. Conditions such as endometriosis can take years to recognise, and your experience matters.",
  },
  {
    slug: "fertile-window-explained",
    title: "The fertile window, explained honestly",
    description: "How the fertile window is estimated, why apps can only approximate it, and what body signs can add.",
    category: "Fertility",
    tone: "sage",
    motif: "dots",
    sections: [
      { heading: "What the fertile window is", body: ["Pregnancy is most likely from intercourse in the five days before ovulation and on the day of ovulation itself. Sperm can survive for several days; an egg survives for about a day."] },
      { heading: "Why estimates are only estimates", body: ["Calendar estimates assume ovulation happens around 14 days before your next period. In reality ovulation timing varies between people and between cycles — even in regular cycles.", "Body signs such as cervical mucus and basal body temperature can add information. Temperature typically rises slightly after ovulation, so it confirms ovulation has probably happened rather than predicting it."] },
      { heading: "Not a method of contraception", body: ["Wren's fertility estimates are for awareness and education only and must not be used to prevent pregnancy. If you're interested in fertility awareness–based methods for contraception, a trained educator or clinician can explain how they're taught and how effective they are."] },
    ],
  },
  {
    slug: "trying-to-conceive-first-steps",
    title: "Trying to conceive: gentle first steps",
    description: "What to consider when you start trying, how long it commonly takes, and when to ask for support.",
    category: "Fertility",
    tone: "lavender",
    motif: "leaf",
    sections: [
      { heading: "It often takes time", body: ["Many couples conceive within a year of regular unprotected sex, but it can take longer and that is common. It's okay to feel hopeful, anxious, or both at once."] },
      { heading: "Before or while you try", body: ["A pre-conception check-in with a clinician can be helpful, especially if you have a long-term condition or take regular medication.", "Supplements such as folic acid are commonly recommended before and in early pregnancy — ask a clinician or pharmacist what's right for you."] },
    ],
    seekCare: "Consider asking for advice if you haven't conceived after 12 months of trying — or after 6 months if you're 35 or older — or sooner if you have irregular periods or a known condition.",
  },
  {
    slug: "first-trimester-what-to-expect",
    title: "The first trimester: what to expect",
    description: "Common early pregnancy changes, from tiredness to nausea, and how to look after yourself through them.",
    category: "Pregnancy",
    tone: "sand",
    motif: "arc",
    sections: [
      { heading: "A lot happens quickly", body: ["The first trimester runs to the end of week 13. Your body is building the placenta and supporting rapid development, which is why tiredness can feel so heavy."] },
      { heading: "Common experiences", body: ["Nausea and vomiting, tender breasts, needing to pee more often, mood changes and food aversions are all common. Some people have few symptoms at all."] },
      { heading: "Looking after yourself", body: ["Rest when you can, eat what you can manage, and keep sipping fluids. Lowering your expectations for a few weeks is a kindness, not a failure."] },
    ],
    seekCare: "Contact your care provider or seek urgent help for bleeding, severe pain in your tummy, pain on one side, or if you can't keep any fluids down.",
  },
  {
    slug: "baby-movements",
    title: "Getting to know your baby's movements",
    description: "When movements usually start, why there's no 'normal' number, and why changes matter.",
    category: "Pregnancy",
    tone: "sand",
    motif: "wave",
    sections: [
      { heading: "When you might feel movement", body: ["Most people start feeling movements between 16 and 24 weeks. It may feel like fluttering at first, becoming kicks, rolls and jabs later."] },
      { heading: "Every baby has their own pattern", body: ["There's no set number of kicks to aim for. What matters is getting to know what's usual for your baby. Movements should continue right up to and during labour."] },
    ],
    seekCare: "If you think your baby's movements have slowed down, stopped or changed, contact your maternity unit or care provider straight away — day or night. Don't wait until the next day and don't rely on an app or home device to check.",
  },
  {
    slug: "fourth-trimester",
    title: "The fourth trimester: recovery after birth",
    description: "Physical and emotional recovery in the weeks after birth, at whatever pace your body needs.",
    category: "Postpartum",
    tone: "blush",
    motif: "moon",
    sections: [
      { heading: "Recovery takes longer than people expect", body: ["The first weeks after birth are a big physical and emotional transition. Bleeding (lochia) usually continues for several weeks and gradually lightens.", "Healing after a vaginal birth or caesarean takes time. There's no milestone you need to hit on a schedule."] },
      { heading: "Feelings can be big", body: ["Many people feel tearful or low a few days after birth — often called the 'baby blues' — and this usually passes within two weeks. Feelings that last longer, or feel overwhelming, deserve support."] },
    ],
    seekCare: "Seek urgent help for heavy bleeding (soaking a pad in an hour or passing large clots), fever, severe headache, chest pain, difficulty breathing, a painful or swollen leg, or any thoughts of harming yourself or your baby.",
  },
  {
    slug: "feeding-your-way",
    title: "Feeding, your way",
    description: "Breastfeeding, pumping, formula or a mix — information without pressure.",
    category: "Postpartum",
    tone: "sage",
    motif: "circle",
    sections: [
      { heading: "Fed and cared for is what matters", body: ["How you feed your baby is a personal decision shaped by your body, your baby, your support and your circumstances. Many families combine methods."] },
      { heading: "Getting support", body: ["Midwives, health visitors, lactation consultants and infant feeding teams can help with positioning, latch, supply and pumping. It's okay to ask early, and to ask more than once."] },
    ],
    seekCare: "Contact a healthcare professional if your baby has fewer wet nappies than expected, seems unusually sleepy or hard to wake for feeds, or if you have a hot, painful area in your breast with fever.",
  },
  {
    slug: "what-is-perimenopause",
    title: "What is perimenopause?",
    description: "The transition before menopause — common changes, typical timing, and why it can feel confusing.",
    category: "Perimenopause",
    tone: "sage",
    motif: "leaf",
    sections: [
      { heading: "A transition, not a single moment", body: ["Perimenopause is the time leading up to menopause when hormone levels fluctuate and periods start to change. It commonly begins in your 40s, but can start earlier, and it can last several years."] },
      { heading: "Common changes", body: ["Periods may become irregular, heavier or lighter. People also report hot flushes, night sweats, sleep changes, mood changes, anxiety, brain fog and joint aches. Symptoms vary widely — some people have few, others many."] },
      { heading: "Tracking can help conversations", body: ["Because symptoms come and go, a simple log can make it easier to describe what's happening to a clinician."] },
    ],
    seekCare: "Speak to a clinician if symptoms are affecting your life, or about very heavy bleeding, bleeding between periods or after sex.",
  },
  {
    slug: "menopause-basics",
    title: "Menopause: the basics",
    description: "What menopause means, what changes afterwards, and how to talk about options with a clinician.",
    category: "Menopause",
    tone: "lavender",
    motif: "moon",
    sections: [
      { heading: "Definition", body: ["Menopause is reached when you haven't had a period for 12 months in a row (for reasons other than pregnancy, breastfeeding or certain treatments). The average age is around 51, but anywhere from the mid-40s to mid-50s is common."] },
      { heading: "Talking about options", body: ["There are a range of approaches for managing symptoms, including lifestyle changes, hormonal and non-hormonal treatments. The right option depends on your health history and preferences — a clinician can talk you through the benefits and risks for you."] },
    ],
    seekCare: "Any bleeding after menopause should always be checked by a clinician — even if it's light or only happens once.",
  },
  {
    slug: "bone-health-midlife",
    title: "Bone health in midlife and beyond",
    description: "Why bone density changes around menopause and everyday habits that support strong bones.",
    category: "Menopause",
    tone: "sand",
    motif: "arc",
    sections: [
      { heading: "Why it changes", body: ["Oestrogen helps protect bone. As levels fall around menopause, bone density can decrease more quickly."] },
      { heading: "Everyday support", body: ["Weight-bearing and strength exercise, enough calcium and vitamin D, not smoking and moderating alcohol are commonly recommended. Ask a clinician whether a bone health assessment is right for you."] },
    ],
  },
  {
    slug: "hormones-101",
    title: "Hormones 101: oestrogen, progesterone and more",
    description: "A plain-language guide to the hormones involved in cycles, pregnancy and menopause.",
    category: "Hormonal health",
    tone: "lavender",
    motif: "dots",
    sections: [
      { heading: "The main players", body: ["Oestrogen supports the growth of the uterine lining and has effects on bone, skin, brain and heart.", "Progesterone prepares the uterus for possible pregnancy and rises after ovulation.", "Follicle-stimulating hormone (FSH) and luteinising hormone (LH) are released by the pituitary gland and help regulate the cycle.", "Testosterone is also present in women and plays a role in energy and libido."] },
      { heading: "A note on 'hormone balancing'", body: ["Be cautious of products promising to 'balance hormones'. Hormones naturally change over a cycle and a lifetime. If you're concerned, testing and interpretation should be guided by a clinician."] },
    ],
  },
  {
    slug: "low-mood-and-anxiety",
    title: "When mood feels heavy: low mood and anxiety",
    description: "Recognising when you might need more support, and small steps that can help on hard days.",
    category: "Mental wellness",
    tone: "lavender",
    motif: "wave",
    sections: [
      { heading: "You're not alone", body: ["Low mood and anxiety are common, and they can be connected to life events, stress, sleep and hormonal changes — or arrive without an obvious reason."] },
      { heading: "Small steps", body: ["Talking to someone you trust, getting outside, keeping a gentle routine and noticing what helps — even a little — can make hard days more manageable."] },
      { heading: "Getting support", body: ["A GP or mental health service can talk through options including talking therapies. You deserve support, and asking is a strength."] },
    ],
    seekCare: "If you're having thoughts of harming yourself or feel unable to keep yourself safe, call your local emergency number now or contact a crisis line in your country.",
  },
  {
    slug: "premenstrual-changes",
    title: "Premenstrual changes and your mood",
    description: "PMS, PMDD and how tracking can help you see the pattern.",
    category: "Mental wellness",
    tone: "blush",
    motif: "circle",
    sections: [
      { heading: "PMS", body: ["Many people notice emotional or physical changes in the days before their period, such as irritability, low mood, bloating or tender breasts. These usually ease once the period starts."] },
      { heading: "PMDD", body: ["Premenstrual dysphoric disorder (PMDD) is a more severe condition where mood symptoms significantly affect daily life. Tracking mood across two or more cycles is often part of how it's assessed by a clinician."] },
    ],
    seekCare: "If premenstrual changes are seriously affecting your relationships, work or safety, talk to a healthcare professional.",
  },
  {
    slug: "sleep-foundations",
    title: "Sleep foundations for real life",
    description: "Evidence-informed habits that support better sleep, without perfectionism.",
    category: "Sleep",
    tone: "lavender",
    motif: "moon",
    sections: [
      { heading: "Consistency over perfection", body: ["Waking at a similar time most days is one of the most reliable ways to support your body clock."] },
      { heading: "Wind-down cues", body: ["Dimmer lights, a cooler room, and a short calming routine signal to your body that it's time to rest. If you can't sleep after a while, getting up and doing something quiet can help more than lying awake."] },
      { heading: "Hormones and sleep", body: ["Sleep can change across the cycle, in pregnancy, after birth and around menopause. Night sweats in particular can disrupt sleep — layers and breathable bedding can help."] },
    ],
    seekCare: "Talk to a clinician about long-term insomnia, loud snoring with pauses in breathing, or daytime sleepiness that affects your safety.",
  },
  {
    slug: "eating-for-energy",
    title: "Eating for steady energy",
    description: "Simple, non-restrictive ideas for meals that keep you going.",
    category: "Nutrition",
    tone: "sage",
    motif: "leaf",
    sections: [
      { heading: "Regular meals", body: ["Eating regularly, including protein, fibre and some healthy fats, helps many people feel steadier through the day."] },
      { heading: "Iron and periods", body: ["Heavy periods can lower iron levels. Iron-rich foods include pulses, leafy greens, red meat and fortified cereals. If you feel unusually tired, a clinician can check your iron levels."] },
      { heading: "No food rules here", body: ["Wren doesn't count calories or label foods as good or bad. If eating feels stressful or out of control, support is available from your GP or an eating disorder service."] },
    ],
  },
  {
    slug: "movement-across-your-cycle",
    title: "Movement that meets you where you are",
    description: "How to adapt activity to your energy, your cycle and your life stage.",
    category: "Exercise",
    tone: "sage",
    motif: "arc",
    sections: [
      { heading: "Listen to your energy", body: ["Some people notice more energy for intense exercise in the first half of their cycle; others don't notice a difference. Let your own body, not a rule, guide you."] },
      { heading: "Strength matters at every age", body: ["Muscle-strengthening activity at least two days a week supports bones, joints and metabolism — especially from midlife onwards."] },
      { heading: "Pregnancy and after birth", body: ["Many people can stay active in pregnancy, and gradual return after birth is encouraged. Check with your care team what's suitable for you, including pelvic floor exercises."] },
    ],
  },
  {
    slug: "sexual-health-checkups",
    title: "Sexual health: check-ups without awkwardness",
    description: "What a sexual health check involves and how to prepare.",
    category: "Sexual health",
    tone: "blush",
    motif: "dots",
    sections: [
      { heading: "Routine and confidential", body: ["Sexual health services are confidential. Many infections have no symptoms, so regular testing is a normal part of looking after yourself if you're sexually active."] },
      { heading: "Preparing", body: ["It can help to note any symptoms, when they started, and questions you have. You can always ask for a clinician of a particular gender if that would make you more comfortable."] },
    ],
  },
  {
    slug: "preparing-for-appointments",
    title: "Making the most of a health appointment",
    description: "How to prepare, what to bring, and how to advocate for yourself kindly and clearly.",
    category: "Hormonal health",
    tone: "sand",
    motif: "dots",
    sections: [
      { heading: "Before you go", body: ["Write down your top two or three concerns, how long they've been happening, and how they affect your life. A symptom summary from your logs can help."] },
      { heading: "In the room", body: ["It's okay to ask the clinician to explain terms, repeat things or write them down. You can ask 'What else could this be?' and 'What happens next?'"] },
    ],
  },
  {
    slug: "stress-and-your-body",
    title: "Stress and your body",
    description: "How stress can show up physically, and gentle ways to give your nervous system a break.",
    category: "Mental wellness",
    tone: "sage",
    motif: "wave",
    sections: [
      { heading: "A whole-body response", body: ["Stress can affect sleep, digestion, mood and, for some people, cycle timing. Noticing it is a first step."] },
      { heading: "Short resets", body: ["Slow breathing with a longer out-breath, a short walk, or a few minutes away from screens can help your body shift out of 'alert' mode."] },
    ],
  },
];

export function articleBySlug(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}

export function readingMinutes(a: Article) {
  const words = a.sections.reduce((n, s) => n + s.body.join(" ").split(/\s+/).length, 0) + (a.seekCare?.split(/\s+/).length ?? 0);
  return Math.max(2, Math.round(words / 200) + 1);
}
