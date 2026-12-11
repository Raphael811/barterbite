// Phone helpers for WhatsApp deep links. Nigerian numbers are usually saved as
// 0803…, so normalise them to the international form wa.me expects.
export const toInternationalPhone = (phone) => {
  const digits = String(phone ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('234')) return digits;
  if (digits.startsWith('0')) return `234${digits.slice(1)}`;
  return digits;
};

export const whatsappLink = (phone, message = '') => {
  const digits = toInternationalPhone(phone);
  if (!digits) return null;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
};
