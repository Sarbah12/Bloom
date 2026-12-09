import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { describeWeeks, dueDateFromLastPeriod, isPlausibleDueDate, nextAntenatalWeek, pregnancyStatus, trimesterOf } from './weeks.ts';

describe('dueDateFromLastPeriod', () => {
  it('adds 280 days for a 28-day cycle', () => {
    assert.equal(dueDateFromLastPeriod('2026-01-01'), '2026-10-08');
  });
  it('moves the date for longer and shorter cycles', () => {
    assert.equal(dueDateFromLastPeriod('2026-01-01', 35), '2026-10-15');
    assert.equal(dueDateFromLastPeriod('2026-01-01', 24), '2026-10-04');
  });
  it('limits the shift for unusual cycle lengths', () => {
    assert.equal(dueDateFromLastPeriod('2026-01-01', 90), '2026-10-22');
    assert.equal(dueDateFromLastPeriod('2026-01-01', 10), '2026-10-01');
  });
});

describe('pregnancyStatus', () => {
  const due = '2026-10-08'; // last period 2026-01-01
  it('counts weeks and days from the last period', () => {
    assert.deepEqual(pregnancyStatus(due, '2026-01-01'), { week: 0, day: 0, trimester: 1, daysToGo: 280, dueDate: due });
    assert.deepEqual(pregnancyStatus(due, '2026-04-19'), { week: 15, day: 3, trimester: 2, daysToGo: 172, dueDate: due });
  });
  it('switches trimester at 14 and 28 weeks', () => {
    assert.equal(pregnancyStatus(due, '2026-04-08')!.trimester, 1); // 13w6d
    assert.equal(pregnancyStatus(due, '2026-04-09')!.trimester, 2); // 14w0d
    assert.equal(pregnancyStatus(due, '2026-07-16')!.trimester, 3); // 28w0d
  });
  it('goes past the due date for up to two weeks', () => {
    assert.equal(pregnancyStatus(due, '2026-10-15')!.daysToGo, -7);
    assert.equal(pregnancyStatus(due, '2026-10-22')!.week, 42);
    assert.equal(pregnancyStatus(due, '2026-10-23'), null);
  });
  it('rejects a due date more than 40 weeks away', () => {
    assert.equal(pregnancyStatus(due, '2025-12-31'), null);
    assert.equal(isPlausibleDueDate('2027-12-01', '2026-01-01'), false);
    assert.equal(isPlausibleDueDate(due, '2026-05-01'), true);
  });
});

describe('helpers', () => {
  it('names trimesters', () => {
    assert.deepEqual([trimesterOf(0), trimesterOf(13), trimesterOf(14), trimesterOf(27), trimesterOf(28)], [1, 1, 2, 2, 3]);
  });
  it('describes weeks in plain words', () => {
    assert.equal(describeWeeks(1, 0), '1 week');
    assert.equal(describeWeeks(14, 1), '14 weeks, 1 day');
    assert.equal(describeWeeks(14, 3), '14 weeks, 3 days');
  });
  it('finds the next WHO antenatal contact', () => {
    assert.equal(nextAntenatalWeek(6), 12);
    assert.equal(nextAntenatalWeek(12), 12);
    assert.equal(nextAntenatalWeek(13), 20);
    assert.equal(nextAntenatalWeek(39), 40);
    assert.equal(nextAntenatalWeek(41), null);
  });
});
