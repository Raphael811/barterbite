import { addPickupPoint, normalizePickupPoint, validatePickupPoint } from './pickupPoints';

describe('pickup point rules', () => {
  it('cleans spacing', () => {
    expect(normalizePickupPoint('  Moremi   Hall gate  ')).toBe('Moremi Hall gate');
  });

  it('rejects an empty point', () => {
    expect(validatePickupPoint([], '   ')).toBe('Type a pickup point first.');
  });

  it('rejects short and long points', () => {
    expect(validatePickupPoint([], 'A')).toBe('Use at least 2 characters.');
    expect(validatePickupPoint([], 'a'.repeat(61))).toBe('Keep each pickup point under 60 characters.');
  });

  it('rejects duplicates regardless of case', () => {
    expect(validatePickupPoint(['Main Gate'], 'main gate')).toBe('That pickup point is already on the list.');
  });

  it('stops at eight points', () => {
    const points = Array.from({ length: 8 }, (_, index) => `Point ${index + 1}`);
    expect(validatePickupPoint(points, 'Extra point')).toBe('You can add up to 8 pickup points.');
  });

  it('adds a clean point', () => {
    expect(addPickupPoint(['Main Gate'], '  Moremi   Hall gate ')).toEqual(['Main Gate', 'Moremi Hall gate']);
  });
});
