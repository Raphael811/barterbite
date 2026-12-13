// Buyer phone numbers are genuinely needed for delivery — the rider calls the
// buyer on arrival. They are stored away from the order document so a vendor
// can never read them straight from Firestore, and the app only unlocks the
// number once the vendor has accepted a delivery order. That keeps the ride
// working without letting a vendor harvest numbers from fresh or pickup orders.

export const CONTACT_VISIBLE_STATUSES = ['accepted', 'ready', 'completed'];

export const canRevealBuyerPhone = (order) =>
  Boolean(order) &&
  order.kind !== 'trade' &&
  order.fulfilment === 'delivery' &&
  CONTACT_VISIBLE_STATUSES.includes(order.status);
