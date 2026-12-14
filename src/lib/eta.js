// Human-readable prep-time copy shared by the shop page, checkout and orders.
export const prepTimeLabel = (minutes, fulfilment = 'pickup') => {
  const value = Math.max(0, Math.round(Number(minutes) || 0));
  if (!value) {
    return fulfilment === 'delivery'
      ? 'Vendor confirms delivery time'
      : 'Vendor confirms ready time';
  }

  return fulfilment === 'delivery'
    ? `Arrives in ~${value}-${value + 10} min`
    : `Ready in ~${value} min`;
};

export const PREP_TIME_OPTIONS = [10, 15, 20, 30, 45, 60];
