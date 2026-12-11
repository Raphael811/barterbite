import { toInternationalPhone, whatsappLink } from './phone';

describe('toInternationalPhone', () => {
  it('turns a local Nigerian number into an international one', () => {
    expect(toInternationalPhone('0803 123 4567')).toBe('2348031234567');
  });

  it('leaves an already international number alone', () => {
    expect(toInternationalPhone('+234 803 123 4567')).toBe('2348031234567');
  });

  it('returns empty for missing input', () => {
    expect(toInternationalPhone('')).toBe('');
    expect(toInternationalPhone(null)).toBe('');
  });
});

describe('whatsappLink', () => {
  it('encodes the message', () => {
    expect(whatsappLink('08031234567', 'Hi there & welcome')).toBe(
      'https://wa.me/2348031234567?text=Hi%20there%20%26%20welcome'
    );
  });

  it('returns null without a phone number', () => {
    expect(whatsappLink('')).toBeNull();
  });
});
