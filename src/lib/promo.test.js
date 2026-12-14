import { isPromoValid, normalizePromoCode, promoDiscount } from './promo';

describe('normalizePromoCode', () => {
  it('trims and uppercases', () => {
    expect(normalizePromoCode('  fresher10 ')).toBe('FRESHER10');
  });

  it('handles missing input', () => {
    expect(normalizePromoCode()).toBe('');
  });
});

describe('isPromoValid', () => {
  it('matches case-insensitively', () => {
    expect(isPromoValid({ code: 'fresher10', shopCode: 'FRESHER10' })).toBe(true);
  });

  it('rejects empty or mismatched codes', () => {
    expect(isPromoValid({ code: '', shopCode: 'FRESHER10' })).toBe(false);
    expect(isPromoValid({ code: 'OTHER', shopCode: 'FRESHER10' })).toBe(false);
    expect(isPromoValid({ code: 'FRESHER10', shopCode: null })).toBe(false);
  });
});

describe('promoDiscount', () => {
  it('applies the percentage to the subtotal', () => {
    expect(promoDiscount({ subtotal: 2500, code: 'FRESHER10', shopCode: 'FRESHER10', percent: 10 })).toBe(250);
  });

  it('rounds to the nearest naira', () => {
    expect(promoDiscount({ subtotal: 1999, code: 'X', shopCode: 'X', percent: 5 })).toBe(100);
  });

  it('returns zero for invalid codes', () => {
    expect(promoDiscount({ subtotal: 2500, code: 'NOPE', shopCode: 'X', percent: 10 })).toBe(0);
  });

  it('clamps percentages to 0-100', () => {
    expect(promoDiscount({ subtotal: 1000, code: 'X', shopCode: 'X', percent: 500 })).toBe(1000);
    expect(promoDiscount({ subtotal: 1000, code: 'X', shopCode: 'X', percent: -20 })).toBe(0);
  });
});
