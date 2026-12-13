// Paid shop boosts ("ads"). A vendor pays for a number of days and their shop
// appears in the Sponsored row at the top of the campus feed.
//
// Boosts are enforced client-side for now: the Firestore rules only allow the
// owner to update their shop, so true payment verification needs a server
// webhook (see the roadmap in README.md).

export const boostPlans = [
  {
    id: '3d',
    days: 3,
    price: 500,
    label: '3 days',
    note: 'A quick weekend push',
  },
  {
    id: '7d',
    days: 7,
    price: 1000,
    label: '7 days',
    note: 'A full week at the top',
    popular: true,
  },
  {
    id: '14d',
    days: 14,
    price: 1800,
    label: '14 days',
    note: 'Best value per day',
  },
];

export const findBoostPlan = (planId) => boostPlans.find((plan) => plan.id === planId) ?? null;

const DAY_MS = 24 * 60 * 60 * 1000;

// Firestore timestamps, ISO strings, millisecond numbers and plain Dates all
// show up depending on where a shop was written from.
export const toBoostDate = (value) => {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'number') return new Date(value);
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000);
  if (typeof value === 'string') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
};

export const boostEnd = (shop) => toBoostDate(shop?.boostUntil);

export const isBoosted = (shop, now = new Date()) => {
  const at = now instanceof Date ? now : new Date();
  const end = boostEnd(shop);
  return Boolean(end && end.getTime() > at.getTime());
};

export const boostDaysLeft = (shop, now = new Date()) => {
  const at = now instanceof Date ? now : new Date();
  const end = boostEnd(shop);
  if (!end) return 0;
  return Math.max(0, Math.ceil((end.getTime() - at.getTime()) / DAY_MS));
};

// Extending an active boost adds to the remaining time instead of replacing it.
export const nextBoostEnd = (shop, days, now = new Date()) => {
  const at = now instanceof Date ? now : new Date();
  const current = boostEnd(shop);
  const start = current && current.getTime() > at.getTime() ? current : at;
  return new Date(start.getTime() + days * DAY_MS);
};

// Stable partition: boosted shops keep their feed order ahead of the rest.
export const sortBoostedFirst = (shops, now = new Date()) => {
  const boosted = [];
  const rest = [];
  shops.forEach((shop) => {
    if (isBoosted(shop, now)) boosted.push(shop);
    else rest.push(shop);
  });
  return [...boosted, ...rest];
};

export const boostUntilLabel = (shop) => {
  const end = boostEnd(shop);
  if (!end) return null;
  return end.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
};
