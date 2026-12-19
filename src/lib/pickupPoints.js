// Rules for the pickup points a seller adds to a shop. A point is a short
// meeting spot such as a hall gate, not a full delivery address.
export const MAX_PICKUP_POINTS = 8;

export const normalizePickupPoint = (value = '') => value.trim().replace(/\s+/g, ' ');

export const validatePickupPoint = (points, value) => {
  const clean = normalizePickupPoint(value);
  if (!clean) return 'Type a pickup point first.';
  if (clean.length < 2) return 'Use at least 2 characters.';
  if (clean.length > 60) return 'Keep each pickup point under 60 characters.';
  if (points.length >= MAX_PICKUP_POINTS) return `You can add up to ${MAX_PICKUP_POINTS} pickup points.`;
  if (points.some((point) => point.toLowerCase() === clean.toLowerCase())) {
    return 'That pickup point is already on the list.';
  }
  return null;
};

export const addPickupPoint = (points, value) => {
  if (validatePickupPoint(points, value)) return points;
  return [...points, normalizePickupPoint(value)];
};
