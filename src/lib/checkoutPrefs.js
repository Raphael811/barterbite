// Remember the last phone number and delivery address so repeat buyers do not
// retype them at checkout. Stored locally only — nothing leaves the device.
const PHONE_KEY = 'barterbite:checkout-phone';
const ADDRESS_KEY = 'barterbite:checkout-address';

const read = (key) => {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
};

const write = (key, value) => {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // Storage is a convenience; checkout still works without it.
  }
};

export const readCheckoutPrefs = () => ({
  phone: read(PHONE_KEY),
  address: read(ADDRESS_KEY),
});

export const saveCheckoutPrefs = ({ phone, address }) => {
  write(PHONE_KEY, String(phone ?? '').trim());
  write(ADDRESS_KEY, String(address ?? '').trim());
};
