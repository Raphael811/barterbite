import { prepTimeLabel } from './eta';

describe('prepTimeLabel', () => {
  it('describes pickup prep time', () => {
    expect(prepTimeLabel(20)).toBe('Ready in ~20 min');
  });

  it('gives a delivery window', () => {
    expect(prepTimeLabel(30, 'delivery')).toBe('Arrives in ~30–40 min');
  });

  it('falls back to the vendor confirming', () => {
    expect(prepTimeLabel(0)).toBe('Vendor confirms ready time');
    expect(prepTimeLabel(undefined, 'delivery')).toBe('Vendor confirms delivery time');
  });
});
