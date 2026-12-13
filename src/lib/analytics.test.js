import { summarizeOrders } from './analytics';

const now = new Date('2026-12-11T12:00:00Z');

const order = (overrides) => ({
  status: 'completed',
  total: 2500,
  createdAt: now,
  items: [{ name: 'Jollof Rice', qty: 1 }],
  ...overrides,
});

describe('summarizeOrders', () => {
  it('counts today and skips cancelled orders', () => {
    const summary = summarizeOrders(
      [
        order({ total: 2500 }),
        order({ status: 'placed', total: 1000, items: [{ name: 'Chapman', qty: 2 }] }),
        order({ status: 'cancelled', total: 9000 }),
      ],
      now
    );

    expect(summary.todayOrders).toBe(2);
    expect(summary.todayValue).toBe(3500);
    expect(summary.pending).toBe(1);
    expect(summary.completed).toBe(1);
  });

  it('ignores orders from other days for today numbers but still counts status', () => {
    const summary = summarizeOrders([order({ createdAt: new Date('2026-12-10T12:00:00Z') })], now);

    expect(summary.todayOrders).toBe(0);
    expect(summary.todayValue).toBe(0);
    expect(summary.completed).toBe(1);
  });

  it('returns the three best selling products by quantity', () => {
    const summary = summarizeOrders(
      [
        order({ items: [{ name: 'Jollof Rice', qty: 5 }] }),
        order({ items: [{ name: 'Chapman', qty: 2 }, { name: 'Jollof Rice', qty: 1 }] }),
        order({ items: [{ name: 'Puff-puff', qty: 3 }] }),
      ],
      now
    );

    expect(summary.topProducts).toEqual([
      { name: 'Jollof Rice', qty: 6 },
      { name: 'Puff-puff', qty: 3 },
      { name: 'Chapman', qty: 2 },
    ]);
  });

  it('counts trade requests as needing action but not as sales', () => {
    const summary = summarizeOrders(
      [
        order({ kind: 'trade', status: 'placed', total: 0, items: [{ name: 'Calculator', qty: 1 }] }),
        order({ total: 2500 }),
      ],
      now
    );

    expect(summary.todayOrders).toBe(1);
    expect(summary.todayValue).toBe(2500);
    expect(summary.pending).toBe(1);
    expect(summary.completed).toBe(1);
    expect(summary.topProducts).toEqual([{ name: 'Jollof Rice', qty: 1 }]);
  });
});
