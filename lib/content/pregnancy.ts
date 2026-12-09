/**
 * Trying to conceive and pregnancy guidance. Written in plain language from
 * WHO antenatal care recommendations, NHS and CDC guidance, with Ghana in mind
 * (malaria prevention, sickle cell testing, 112 for emergencies).
 *
 * REVIEW STATUS: pending until a qualified clinician (ideally a midwife or
 * obstetrician working in Ghana) has reviewed it. The app shows that status.
 */
import type { Trimester } from '@/lib/pregnancy/weeks';

export const PREGNANCY_REVIEW: { status: 'pending' } | { status: 'reviewed'; by: string; on: string } = { status: 'pending' };

export const PREGNANCY_DISCLAIMER =
  'Bloom gives general information and does not replace antenatal care. If something feels wrong, trust yourself: go to the nearest health facility or call 112.';

export interface Guide {
  heading: string;
  bullets: string[];
}

/* ----------------------------------------------------------- Trying to conceive */

export const CONCEIVE_TIPS: Guide[] = [
  {
    heading: 'Get ready',
    bullets: [
      'Take a folic acid tablet (400 micrograms) every day from now until you are 12 weeks pregnant. It helps prevent problems with the baby’s brain and spine.',
      'Stop smoking and avoid alcohol. This matters for your partner too.',
      'Ask a pharmacist or doctor about any medicines you take, including herbal mixtures.',
      'Eat a varied diet and stay active. A healthy weight makes it easier to conceive.',
    ],
  },
  {
    heading: 'Have a check-up first',
    bullets: [
      'Know your blood group and your sickle cell status (genotype). If you and your partner both carry the trait, ask about what that means for a baby.',
      'Ask about tests for HIV, hepatitis B and syphilis, and whether you are protected against rubella.',
      'If you have a long-term condition such as high blood pressure, diabetes, sickle cell disease or epilepsy, plan the pregnancy with your doctor.',
    ],
  },
  {
    heading: 'Timing',
    bullets: [
      'Having sex every 2 to 3 days through your cycle gives you the best chance. You don’t need to time it exactly.',
      'You are most likely to conceive in the few days up to and including ovulation. Bloom shows an estimate of these days on your calendar.',
      'If your period is late, a pregnancy test works from the first day of the missed period.',
    ],
  },
];

export const CONCEIVE_SEE_DOCTOR: string[] = [
  'You have been trying for a year without getting pregnant (or 6 months if you are 35 or older).',
  'Your periods are irregular, very painful or have stopped.',
  'You have had pelvic infections, endometriosis or surgery on your womb or tubes.',
  'You or your partner know of a health problem that could affect fertility.',
];

/* -------------------------------------------------------------------- Pregnant */

export const FIRST_STEPS: string[] = [
  'Start antenatal care early, ideally before 12 weeks. Bring any medicines you take.',
  'Keep taking folic acid until 12 weeks. The clinic will usually give you iron and folic acid to take for the rest of the pregnancy.',
  'Keep your maternal health record book safe and take it to every visit.',
];

export interface TrimesterGuide {
  trimester: Trimester;
  title: string;
  weeks: string;
  body: string[];
  tips: string[];
}

export const TRIMESTERS: TrimesterGuide[] = [
  {
    trimester: 1,
    title: 'First trimester',
    weeks: 'Weeks 1 to 13',
    body: [
      'Tiredness, feeling sick or vomiting (at any time of day, not only the morning)',
      'Sore or larger breasts',
      'Needing to pass urine more often',
      'Mood changes, and going off some foods or smells',
    ],
    tips: [
      'Book your first antenatal visit if you haven’t yet.',
      'For sickness, eat small meals often, try plain foods such as bread or crackers, and sip water through the day.',
      'Rest when you can. Tiredness usually eases after week 12.',
      'Keep taking folic acid every day.',
      'Avoid alcohol and smoking, and check medicines before taking them.',
    ],
  },
  {
    trimester: 2,
    title: 'Second trimester',
    weeks: 'Weeks 14 to 27',
    body: [
      'Sickness usually eases and energy often comes back',
      'Your bump starts to show',
      'You may feel the baby move, usually between 16 and 24 weeks',
      'Heartburn, backache or leg cramps can start',
    ],
    tips: [
      'Take the iron and folic acid your clinic gives you every day.',
      'Sleep under an insecticide-treated mosquito net every night, and take the malaria prevention medicine offered at the clinic.',
      'Eat a mix of beans, eggs, well-cooked fish and meat, leafy greens and fruit.',
      'Keep active with walking or other gentle exercise.',
      'Ask about your ultrasound scan and the tetanus vaccine at your visits.',
    ],
  },
  {
    trimester: 3,
    title: 'Third trimester',
    weeks: 'Week 28 to birth',
    body: [
      'Heartburn, swollen feet and backache',
      'Trouble sleeping and needing to pass urine more often',
      'Practice tightenings of the belly that come and go',
      'The baby’s movements follow a pattern you will get to know',
    ],
    tips: [
      'Go to sleep on your side, not on your back.',
      'Get to know your baby’s movements. If they slow down or stop, go to the hospital the same day.',
      'Decide where you will give birth, and arrange transport and money for when labour starts.',
      'Pack a bag: your record book, cloths or pads, clothes for you and the baby.',
      'Plan to breastfeed within the first hour after birth.',
    ],
  },
];

export const LABOUR_SIGNS: string[] = [
  'Contractions that come regularly and get stronger and closer together',
  'Your waters break (a gush or steady trickle of fluid)',
  'A plug of sticky pink or brown mucus (a “show”)',
];

/** WHO danger signs: go now, day or night. */
export const GO_NOW: string[] = [
  'Any bleeding from the vagina',
  'Severe headache, blurred vision or seeing spots',
  'Fits (convulsions) or fainting',
  'Sudden swelling of your face, hands or fingers',
  'Severe pain in your belly',
  'Fever or chills',
  'Trouble breathing or chest pain',
  'Your baby is moving less than usual or has stopped moving',
  'Fluid leaking from the vagina, especially if it is green or brown',
  'Regular contractions before 37 weeks',
  'Vomiting so much you can’t keep water down',
  'In early pregnancy: pain low on one side of the belly, or pain at the tip of your shoulder',
  'Thoughts of harming yourself or your baby',
];

/** Not an emergency, but don’t wait for your next visit. */
export const CALL_SOON: string[] = [
  'Pain or burning when you pass urine',
  'Unusual discharge or itching',
  'Itching on your hands and feet, especially at night',
  'Feeling low, anxious or unable to cope for more than two weeks',
];

export const ANTENATAL_CHECKS: string[] = [
  'Blood pressure, weight and a urine test',
  'Blood tests for anaemia, blood group, HIV, syphilis, hepatitis B and sickle cell',
  'An ultrasound scan, ideally before 24 weeks',
  'Checks on the baby’s growth and heartbeat',
  'Iron and folic acid, malaria prevention and the tetanus vaccine',
];

export const PRECAUTIONS: Guide[] = [
  {
    heading: 'Medicines',
    bullets: [
      'Check every medicine with a health worker or pharmacist first, including herbal mixtures and things you buy over the counter.',
      'Paracetamol is usually fine for pain or fever. Avoid ibuprofen and similar painkillers unless a doctor says so.',
    ],
  },
  {
    heading: 'Food and drink',
    bullets: [
      'Cook meat, eggs and fish until they are hot all the way through.',
      'Wash fruit and vegetables well, and avoid unpasteurised milk.',
      'Keep caffeine to about 200 mg a day: roughly two cups of coffee, or four cups of tea.',
      'Avoid liver and vitamin A supplements, and fish that can be high in mercury, such as shark and swordfish.',
      'No alcohol. No amount is known to be safe.',
    ],
  },
  {
    heading: 'Malaria',
    bullets: [
      'Malaria is more dangerous in pregnancy. Sleep under a treated net every night.',
      'Take the malaria prevention medicine your clinic offers.',
      'If you get a fever, get tested the same day.',
    ],
  },
  {
    heading: 'Everyday life',
    bullets: [
      'Don’t smoke, and keep away from other people’s smoke.',
      'Avoid heavy lifting and contact sports. Walking and gentle exercise are good for you.',
      'Wash your hands after handling raw meat, soil or animal waste.',
      'In a car, wear the seat belt with the lower strap under your bump.',
      'Sex is usually safe unless your health worker has told you otherwise.',
    ],
  },
];

export const PREGNANCY_SOURCES: { label: string; url: string }[] = [
  {
    label: 'WHO: Recommendations on antenatal care for a positive pregnancy experience',
    url: 'https://www.who.int/publications/i/item/9789241549912',
  },
  { label: 'NHS: Trying to get pregnant', url: 'https://www.nhs.uk/pregnancy/trying-for-a-baby/' },
  { label: 'NHS: Your pregnancy and baby guide', url: 'https://www.nhs.uk/pregnancy/' },
  { label: 'NHS: Foods to avoid in pregnancy', url: 'https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/' },
  { label: 'CDC: Urgent maternal warning signs', url: 'https://www.cdc.gov/hearher/maternal-warning-signs/index.html' },
];
