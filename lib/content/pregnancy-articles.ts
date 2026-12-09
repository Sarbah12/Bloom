/**
 * The pregnancy guidance as articles, so Bloom Assistant can search it and
 * link to it. Built from the same lists the Pregnancy screen shows, so the two
 * never drift apart. Not listed on the Learn grid (the Pregnancy card leads
 * there), but readable at /learn/<slug>.
 */
import type { Article } from './articles.ts';
import {
  ANTENATAL_CHECKS,
  CALL_SOON,
  CONCEIVE_SEE_DOCTOR,
  CONCEIVE_TIPS,
  FIRST_STEPS,
  GO_NOW,
  LABOUR_SIGNS,
  PRECAUTIONS,
  PREGNANCY_REVIEW,
  PREGNANCY_SOURCES,
  TRIMESTERS,
} from './pregnancy.ts';

const base = { category: 'Pregnancy' as const, sources: PREGNANCY_SOURCES, review: PREGNANCY_REVIEW };

const trimester = (n: 1 | 2 | 3, slug: string, summary: string): Article => {
  const t = TRIMESTERS[n - 1];
  return {
    ...base,
    slug,
    title: `Pregnancy: ${t.title.toLowerCase()}`,
    keywords: `${t.title} ${t.weeks} ${['', 'early pregnancy', 'middle of pregnancy', 'late pregnancy birth'][n]}`,
    minutes: 3,
    summary,
    sections: [
      ...(n === 1 ? [{ heading: 'First steps in pregnancy', bullets: FIRST_STEPS }] : []),
      { heading: 'What you might notice', bullets: t.body },
      { heading: 'What to do', bullets: t.tips },
      ...(n === 3 ? [{ heading: 'Signs that labour is starting', bullets: LABOUR_SIGNS }] : []),
    ],
  };
};

export const PREGNANCY_ARTICLES: Article[] = [
  {
    ...base,
    slug: 'trying-to-conceive',
    keywords: 'getting pregnant conceive fertility preparing for pregnancy',
    title: 'Trying to conceive',
    minutes: 3,
    summary: 'How to prepare for pregnancy, the best timing, and when to see a doctor about fertility.',
    sections: [
      ...CONCEIVE_TIPS.map((g) => ({ heading: g.heading, bullets: g.bullets })),
      { heading: 'When to see a doctor about getting pregnant', bullets: CONCEIVE_SEE_DOCTOR },
    ],
  },
  trimester(1, 'pregnancy-first-trimester', 'Early pregnancy: morning sickness, tiredness, starting antenatal care and folic acid.'),
  trimester(
    2,
    'pregnancy-second-trimester',
    'The middle of pregnancy: feeling the baby move, iron, malaria prevention, scans and staying active.',
  ),
  trimester(
    3,
    'pregnancy-third-trimester',
    'Late pregnancy: the baby’s movements, sleeping on your side, getting ready for birth and signs of labour.',
  ),
  {
    ...base,
    slug: 'pregnancy-when-to-go-to-hospital',
    keywords: 'pregnancy danger signs emergency hospital urgent',
    title: 'When to go to hospital',
    minutes: 2,
    summary: 'Danger signs in pregnancy that need a hospital straight away, and problems to see your clinic about soon.',
    sections: [
      { heading: 'Go to a hospital now, or call 112, if you have', bullets: GO_NOW },
      { heading: 'Contact your antenatal clinic soon if you have', bullets: CALL_SOON },
    ],
  },
  {
    ...base,
    slug: 'antenatal-visits',
    keywords: 'antenatal prenatal clinic visits check-ups scans',
    title: 'Antenatal visits',
    minutes: 2,
    summary: 'WHO recommends at least 8 antenatal clinic visits. Here is when to go and the checks at each visit.',
    sections: [
      {
        heading: 'When to go',
        paragraphs: [
          'Start antenatal care early, before 12 weeks if you can. WHO recommends at least 8 contacts: the first before 12 weeks, then at 20, 26, 30, 34, 36, 38 and 40 weeks.',
        ],
      },
      { heading: 'What happens at antenatal visits', bullets: ANTENATAL_CHECKS },
    ],
  },
  {
    ...base,
    slug: 'pregnancy-precautions',
    keywords: 'pregnancy avoid food eat drink medicines painkillers malaria safe',
    title: 'Pregnancy precautions',
    minutes: 3,
    summary: 'What to avoid in pregnancy and how to stay safe: medicines, food and drink, malaria and everyday life.',
    sections: PRECAUTIONS.map((g) => ({ heading: g.heading, bullets: g.bullets })),
  },
];
