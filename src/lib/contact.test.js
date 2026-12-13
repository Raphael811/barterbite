import { canRevealBuyerPhone, CONTACT_VISIBLE_STATUSES } from './contact';

const delivery = {
  kind: 'sale',
  fulfilment: 'delivery',
  status: 'accepted',
};

describe('canRevealBuyerPhone', () => {
  it('unlocks the buyer number for an accepted delivery order', () => {
    expect(canRevealBuyerPhone(delivery)).toBe(true);
    expect(canRevealBuyerPhone({ ...delivery, status: 'ready' })).toBe(true);
    expect(canRevealBuyerPhone({ ...delivery, status: 'completed' })).toBe(true);
  });

  it('keeps the number hidden until the vendor accepts', () => {
    expect(canRevealBuyerPhone({ ...delivery, status: 'placed' })).toBe(false);
  });

  it('never unlocks pickups, trades or cancelled orders', () => {
    expect(canRevealBuyerPhone({ ...delivery, fulfilment: 'pickup' })).toBe(false);
    expect(canRevealBuyerPhone({ ...delivery, kind: 'trade', status: 'completed' })).toBe(false);
    expect(canRevealBuyerPhone({ ...delivery, status: 'cancelled' })).toBe(false);
    expect(canRevealBuyerPhone(null)).toBe(false);
  });

  it('keeps the visible statuses in sync with the rules', () => {
    expect(CONTACT_VISIBLE_STATUSES).toEqual(['accepted', 'ready', 'completed']);
  });
});
