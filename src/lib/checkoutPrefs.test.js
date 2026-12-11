import { readCheckoutPrefs, saveCheckoutPrefs } from './checkoutPrefs';

describe('checkout prefs', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns empty values when nothing is stored', () => {
    expect(readCheckoutPrefs()).toEqual({ phone: '', address: '' });
  });

  it('round-trips the phone and address', () => {
    saveCheckoutPrefs({ phone: ' 08031234567 ', address: 'Moremi Hall, Block B' });
    expect(readCheckoutPrefs()).toEqual({
      phone: '08031234567',
      address: 'Moremi Hall, Block B',
    });
  });

  it('clears values that are removed', () => {
    saveCheckoutPrefs({ phone: '08031234567', address: 'Moremi Hall' });
    saveCheckoutPrefs({ phone: '', address: '' });
    expect(readCheckoutPrefs()).toEqual({ phone: '', address: '' });
  });
});
