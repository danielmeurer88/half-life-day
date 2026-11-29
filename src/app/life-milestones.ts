const MS_PER_DAY = 86_400_000;

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const NUMBER_FORMATTER = new Intl.NumberFormat('en-US');

export type DayNumber = number;

export type MilestoneStatus = 'past' | 'today' | 'upcoming';

export interface Milestone {
  denominator: 2 | 3 | 4;
  fraction: string;
  label: string;
  percent: number;
  day: DayNumber;
  dateLabel: string;
  relativeLabel: string;
  status: MilestoneStatus;
  olderAge: number;
  youngerAge: number;
}

export interface MilestoneSet {
  olderBirthDay: DayNumber;
  youngerBirthDay: DayNumber;
  olderBirthdayLabel: string;
  youngerBirthdayLabel: string;
  gapDays: number;
  gapLabel: string;
  milestones: Milestone[];
}

const MILESTONE_DEFINITIONS = [
  { denominator: 2, fraction: '½', label: 'Half', percent: 50 },
  { denominator: 3, fraction: '⅓', label: 'A third', percent: 100 / 3 },
  { denominator: 4, fraction: '¼', label: 'A quarter', percent: 25 },
] as const;

/**
 * Parses a value from an `<input type="date">` as a UTC day number.
 * Returns null for incomplete or invalid dates.
 */
export function parseDateInput(value: string): DayNumber | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(Date.UTC(year, month - 1, day));

  // Date.UTC maps years 0-99 to 1900-1999, so set those explicitly.
  if (year < 100) {
    date.setUTCFullYear(year);
  }

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return Math.floor(date.getTime() / MS_PER_DAY);
}

/** The current calendar day in the user's local time zone, as a day number. */
export function todayDayNumber(): DayNumber {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / MS_PER_DAY);
}

export function formatDay(day: DayNumber): string {
  return DATE_FORMATTER.format(new Date(day * MS_PER_DAY));
}

export function ageInYears(birthDay: DayNumber, atDay: DayNumber): number {
  const birth = new Date(birthDay * MS_PER_DAY);
  const at = new Date(atDay * MS_PER_DAY);

  let years = at.getUTCFullYear() - birth.getUTCFullYear();
  const hasNotHadBirthday =
    at.getUTCMonth() < birth.getUTCMonth() ||
    (at.getUTCMonth() === birth.getUTCMonth() && at.getUTCDate() < birth.getUTCDate());

  if (hasNotHadBirthday) {
    years -= 1;
  }

  return Math.max(0, years);
}

function relativeLabel(day: DayNumber, today: DayNumber): string {
  const difference = day - today;

  if (difference === 0) {
    return 'today';
  }

  const days = Math.abs(difference);
  const unit = days === 1 ? 'day' : 'days';

  return difference > 0
    ? `in ${NUMBER_FORMATTER.format(days)} ${unit}`
    : `${NUMBER_FORMATTER.format(days)} ${unit} ago`;
}

function statusFor(day: DayNumber, today: DayNumber): MilestoneStatus {
  if (day < today) {
    return 'past';
  }
  if (day > today) {
    return 'upcoming';
  }
  return 'today';
}

/**
 * Calculates when the older person has known the younger for 1/2, 1/3 and
 * 1/4 of the older person's life, assuming they met on the younger's birthday.
 *
 * If A is the older birthday, B the younger birthday and n the denominator:
 *   D - B = (D - A) / n   =>   D = (n * B - A) / (n - 1)
 */
export function buildMilestoneSet(
  firstDay: DayNumber,
  secondDay: DayNumber,
  today: DayNumber,
): MilestoneSet {
  const olderBirthDay = Math.min(firstDay, secondDay);
  const youngerBirthDay = Math.max(firstDay, secondDay);
  const gapDays = youngerBirthDay - olderBirthDay;

  const milestones = MILESTONE_DEFINITIONS.map((definition) => {
    const { denominator, fraction, label, percent } = definition;

    // The exact instant can fall partway through a day. The calendar day on
    // which the milestone is reached is the floor of that instant.
    const day = Math.floor((denominator * youngerBirthDay - olderBirthDay) / (denominator - 1));

    return {
      denominator,
      fraction,
      label,
      percent,
      day,
      dateLabel: formatDay(day),
      relativeLabel: relativeLabel(day, today),
      status: statusFor(day, today),
      olderAge: ageInYears(olderBirthDay, day),
      youngerAge: ageInYears(youngerBirthDay, day),
    } satisfies Milestone;
  });

  return {
    olderBirthDay,
    youngerBirthDay,
    olderBirthdayLabel: formatDay(olderBirthDay),
    youngerBirthdayLabel: formatDay(youngerBirthDay),
    gapDays,
    gapLabel: `${NUMBER_FORMATTER.format(gapDays)} ${gapDays === 1 ? 'day' : 'days'} apart`,
    milestones,
  };
}
