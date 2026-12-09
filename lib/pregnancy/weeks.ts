/**
 * Pregnancy dates. Pure functions, so they can be tested without the app.
 *
 * Pregnancy is counted from the first day of the last period (LMP), the way
 * clinics count it: a due date is 280 days (40 weeks) after the LMP. For
 * cycles longer or shorter than 28 days the date moves by the difference,
 * because ovulation happens later or earlier.
 */
import { addDays, diffDays, type ISODate } from '../cycle/dates.ts';

export const PREGNANCY_DAYS = 280;

/** Latest point we still show week-by-week guidance (42 weeks). */
const LAST_DAY = 42 * 7;

export type Trimester = 1 | 2 | 3;

export interface PregnancyStatus {
  /** Completed weeks, e.g. 14 for "14 weeks and 3 days". */
  week: number;
  /** Days into the current week, 0 to 6. */
  day: number;
  trimester: Trimester;
  /** Days until the due date. Negative once it has passed. */
  daysToGo: number;
  dueDate: ISODate;
}

/** Estimated due date from the first day of the last period. */
export function dueDateFromLastPeriod(lastPeriodStart: ISODate, cycleLength = 28): ISODate {
  const shift = Math.max(-7, Math.min(14, Math.round(cycleLength) - 28));
  return addDays(lastPeriodStart, PREGNANCY_DAYS + shift);
}

/** Weeks 1 to 13 are the first trimester, 14 to 27 the second, 28 on the third. */
export function trimesterOf(week: number): Trimester {
  if (week < 14) return 1;
  if (week < 28) return 2;
  return 3;
}

/**
 * Where a pregnancy is today, or null when the due date makes no sense for
 * today (more than 40 weeks away, or more than two weeks past).
 */
export function pregnancyStatus(dueDate: ISODate, today: ISODate): PregnancyStatus | null {
  const daysToGo = diffDays(today, dueDate);
  const daysPregnant = PREGNANCY_DAYS - daysToGo;
  if (daysPregnant < 0 || daysPregnant > LAST_DAY) return null;
  const week = Math.floor(daysPregnant / 7);
  return { week, day: daysPregnant % 7, trimester: trimesterOf(week), daysToGo, dueDate };
}

/** "14 weeks, 3 days" */
export function describeWeeks(week: number, day: number): string {
  const w = `${week} ${week === 1 ? 'week' : 'weeks'}`;
  return day ? `${w}, ${day} ${day === 1 ? 'day' : 'days'}` : w;
}

/**
 * WHO recommends at least eight antenatal contacts: the first in the first
 * 12 weeks, then at 20, 26, 30, 34, 36, 38 and 40 weeks.
 */
export const ANTENATAL_WEEKS = [12, 20, 26, 30, 34, 36, 38, 40] as const;

/** The next recommended antenatal contact, or null after 40 weeks. */
export function nextAntenatalWeek(week: number): number | null {
  return ANTENATAL_WEEKS.find((w) => w >= week) ?? null;
}

/** A due date someone could plausibly enter today. */
export function isPlausibleDueDate(dueDate: ISODate, today: ISODate): boolean {
  return pregnancyStatus(dueDate, today) !== null;
}
