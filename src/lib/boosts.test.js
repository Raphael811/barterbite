import {
  boostDaysLeft,
  boostUntilLabel,
  findBoostPlan,
  isBoosted,
  nextBoostEnd,
  sortBoostedFirst,
  toBoostDate,
} from './boosts';

const now = new Date('2026-12-13T10:00:00.000Z');
const days = (count) => new Date(now.getTime() + count * 24 * 60 * 60 * 1000);

describe('boost plans', () => {
  it('offers three paid durations', () => {
    expect(findBoostPlan('3d')).toMatchObject({ days: 3, price: 500 });
    expect(findBoostPlan('7d')).toMatchObject({ days: 7, price: 1000 });
    expect(findBoostPlan('14d')).toMatchObject({ days: 14, price: 1800 });
    expect(findBoostPlan('nope')).toBeNull();
  });
});

describe('boost timing', () => {
  it('reads Firestore timestamps, Dates, numbers and ISO strings', () => {
    const date = days(2);
    expect(toBoostDate({ toDate: () => date })).toBe(date);
    expect(toBoostDate(date)).toBe(date);
    expect(toBoostDate(date.getTime())).toEqual(date);
    expect(toBoostDate({ seconds: date.getTime() / 1000 })).toEqual(date);
    expect(toBoostDate(date.toISOString())).toEqual(date);
    expect(toBoostDate(null)).toBeNull();
    expect(toBoostDate('not a date')).toBeNull();
  });

  it('treats only future boosts as active', () => {
    expect(isBoosted({ boostUntil: days(1) }, now)).toBe(true);
    expect(isBoosted({ boostUntil: days(-1) }, now)).toBe(false);
    expect(isBoosted({}, now)).toBe(false);
    // Also safe when used directly as an array callback (index in the now slot).
    const soon = new Date(Date.now() + 24 * 60 * 60 * 1000);
    expect([{ boostUntil: soon }].filter(isBoosted)).toHaveLength(1);
  });

  it('rounds remaining days up', () => {
    expect(boostDaysLeft({ boostUntil: days(2.2) }, now)).toBe(3);
    expect(boostDaysLeft({ boostUntil: days(-1) }, now)).toBe(0);
    expect(boostDaysLeft({}, now)).toBe(0);
  });

  it('extends an active boost instead of restarting it', () => {
    const active = nextBoostEnd({ boostUntil: days(5) }, 7, now);
    expect(boostDaysLeft({ boostUntil: active }, now)).toBe(12);

    const expired = nextBoostEnd({ boostUntil: days(-2) }, 3, now);
    expect(boostDaysLeft({ boostUntil: expired }, now)).toBe(3);

    const fresh = nextBoostEnd({}, 7, now);
    expect(boostDaysLeft({ boostUntil: fresh }, now)).toBe(7);
  });

  it('formats the end date for the seller', () => {
    expect(boostUntilLabel({ boostUntil: days(3) })).toContain('2026');
    expect(boostUntilLabel({})).toBeNull();
  });
});

describe('sortBoostedFirst', () => {
  it('moves active boosts ahead while keeping feed order', () => {
    const shops = [
      { id: 'new', createdAt: 3 },
      { id: 'boosted', boostUntil: days(4), createdAt: 2 },
      { id: 'old', createdAt: 1 },
      { id: 'expired', boostUntil: days(-1), createdAt: 0 },
    ];

    expect(sortBoostedFirst(shops, now).map((shop) => shop.id)).toEqual([
      'boosted',
      'new',
      'old',
      'expired',
    ]);
  });
});
