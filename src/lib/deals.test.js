import { dealCode, dealLabel, dealShops, dealPercent, hasDeal } from './deals';

const tunde = { promoCode: ' fresher10 ', promoPercent: 10 };
const gadgets = { promoCode: null, promoPercent: 0 };

describe('hasDeal', () => {
  it('recognises a promo code with a percentage off', () => {
    expect(hasDeal(tunde)).toBe(true);
    expect(hasDeal({ promoCode: 'EAT', promoPercent: '15' })).toBe(true);
  });

  it('ignores missing codes, zero percent and bad input', () => {
    expect(hasDeal(gadgets)).toBe(false);
    expect(hasDeal({ promoCode: 'X', promoPercent: 0 })).toBe(false);
    expect(hasDeal(null)).toBe(false);
    expect(hasDeal({ promoCode: '   ', promoPercent: 20 })).toBe(false);
  });
});

describe('deal helpers', () => {
  it('normalizes the code buyers type at checkout', () => {
    expect(dealCode(tunde)).toBe('FRESHER10');
  });

  it('labels and clamps the discount', () => {
    expect(dealLabel(tunde)).toBe('10% off');
    expect(dealPercent({ promoPercent: 140 })).toBe(100);
    expect(dealPercent({ promoPercent: -5 })).toBe(0);
  });

  it('filters a shop list down to live deals', () => {
    expect(dealShops([tunde, gadgets])).toEqual([tunde]);
    expect(dealShops(null)).toEqual([]);
  });
});
