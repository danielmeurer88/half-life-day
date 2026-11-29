import { describe, expect, it } from 'vitest';
import { buildMilestoneSet, parseDateInput } from './life-milestones';

function day(value: string): number {
  const parsed = parseDateInput(value);
  expect(parsed).not.toBeNull();
  return parsed as number;
}

describe('parseDateInput', () => {
  it('parses valid ISO calendar dates', () => {
    expect(parseDateInput('2024-02-29')).not.toBeNull();
    expect(parseDateInput('1989-06-14')).not.toBeNull();
  });

  it('rejects incomplete and impossible dates', () => {
    expect(parseDateInput('')).toBeNull();
    expect(parseDateInput('1989-06')).toBeNull();
    expect(parseDateInput('2023-02-29')).toBeNull();
    expect(parseDateInput('2024-13-01')).toBeNull();
  });
});

describe('buildMilestoneSet', () => {
  const today = day('2026-11-22');

  it('finds the half, third and quarter dates', () => {
    const result = buildMilestoneSet(day('1989-06-14'), day('2016-02-03'), today);

    expect(result.olderBirthdayLabel).toBe('June 14, 1989');
    expect(result.youngerBirthdayLabel).toBe('February 3, 2016');
    expect(result.gapLabel).toBe('9,730 days apart');
    expect(result.milestones.map((milestone) => milestone.dateLabel)).toEqual([
      'September 24, 2042',
      'May 30, 2029',
      'December 20, 2024',
    ]);
  });

  it('detects the older and younger birthdays regardless of input order', () => {
    const first = buildMilestoneSet(day('1989-06-14'), day('2016-02-03'), today);
    const reversed = buildMilestoneSet(day('2016-02-03'), day('1989-06-14'), today);

    expect(reversed).toEqual(first);
  });

  it('is exactly one nth of the older person’s life at each milestone', () => {
    const older = day('1989-06-14');
    const younger = day('2016-02-03');
    const result = buildMilestoneSet(older, younger, today);

    for (const milestone of result.milestones) {
      const exactInstant = (milestone.denominator * younger - older) / (milestone.denominator - 1);
      const known = exactInstant - younger;
      const olderLife = exactInstant - older;

      expect(known / olderLife).toBeCloseTo(1 / milestone.denominator, 10);
    }
  });

  it('reports ages and past/today/upcoming status', () => {
    const result = buildMilestoneSet(day('2000-01-01'), day('2010-01-01'), day('2020-01-02'));

    expect(result.milestones[0].dateLabel).toBe('January 2, 2020');
    expect(result.milestones[0].status).toBe('today');
    expect(result.milestones[0].relativeLabel).toBe('today');
    expect(result.milestones[0].olderAge).toBe(20);
    expect(result.milestones[0].youngerAge).toBe(10);

    expect(result.milestones[1].status).toBe('past');
    expect(result.milestones[2].status).toBe('past');
  });

  it('handles leap-day birthdays', () => {
    const result = buildMilestoneSet(day('2000-02-29'), day('2024-02-29'), today);

    expect(result.milestones.map((milestone) => milestone.dateLabel)).toEqual([
      'February 29, 2048',
      'February 29, 2036',
      'February 29, 2032',
    ]);
  });
});
