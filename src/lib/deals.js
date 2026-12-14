import { normalizePromoCode } from './promo';

// A shop "deal" is simply its own promo code with a real percentage off. The
// feed highlights vendors that are already running one, so buyers see current
// offers without inventing discounts or copying another app's promotions.
export const hasDeal = (shop) => {
  const percent = Number(shop?.promoPercent) || 0;
  return Boolean(normalizePromoCode(shop?.promoCode)) && percent > 0;
};

export const dealPercent = (shop) => Math.min(Math.max(Number(shop?.promoPercent) || 0, 0), 100);

export const dealLabel = (shop) => `${dealPercent(shop)}% off`;

export const dealCode = (shop) => normalizePromoCode(shop?.promoCode);

export const dealShops = (shops = []) => (Array.isArray(shops) ? shops.filter(hasDeal) : []);
