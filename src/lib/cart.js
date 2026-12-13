// Pure cart helpers. Kept separate from React so the single-vendor rule and
// totals can be unit tested without a DOM.
import { variantPrice } from './variants';

export const emptyCart = { shop: null, items: [] };

// A product can be sold in several portions, so each cart line needs its own id
// rather than just the product id.
export const cartLineId = (productId, variantId) =>
  variantId ? `${productId}::${variantId}` : productId;

const lineIdOf = (item) => item.lineId ?? cartLineId(item.productId, item.variantId);

const toCartItem = (product, quantity, variant) => ({
  productId: product.id,
  lineId: cartLineId(product.id, variant?.id),
  variantId: variant?.id ?? null,
  variantLabel: variant?.label ?? null,
  name: product.name,
  price: variantPrice(product, variant),
  imageUrl: product.imageUrl || null,
  qty: quantity,
});

/**
 * Add a product to the cart. A cart only ever holds one vendor's items, so
 * adding from a different shop clears what was there and starts over.
 * Returns the next cart plus whether an existing vendor was replaced.
 */
export const addToCart = (cart, product, quantity = 1, variant = null) => {
  const current = cart ?? emptyCart;
  const shop = {
    shopId: product.shopId,
    shopName: product.shopName,
    universityId: product.universityId,
  };

  const sameShop = current.shop?.shopId === shop.shopId;
  const replaced = Boolean(current.shop) && !sameShop;
  const baseItems = sameShop ? current.items : [];

  const lineId = cartLineId(product.id, variant?.id);
  const existing = baseItems.find((item) => lineIdOf(item) === lineId);
  const items = existing
    ? baseItems.map((item) => (lineIdOf(item) === lineId ? { ...item, qty: item.qty + quantity } : item))
    : [...baseItems, toCartItem(product, quantity, variant)];

  return { cart: { shop, items }, replaced };
};

/** Set a cart line's quantity; a quantity of zero or less removes it. */
export const setItemQuantity = (cart, lineId, quantity) => {
  const current = cart ?? emptyCart;

  return {
    ...current,
    items:
      quantity <= 0
        ? current.items.filter((item) => lineIdOf(item) !== lineId)
        : current.items.map((item) => (lineIdOf(item) === lineId ? { ...item, qty: quantity } : item)),
  };
};

/** Subtotal and item count, used by the drawer, navbar badge and checkout. */
export const cartTotals = (cart) => {
  const items = cart?.items ?? [];

  return {
    subtotal: items.reduce((total, item) => total + item.price * item.qty, 0),
    count: items.reduce((total, item) => total + item.qty, 0),
  };
};

/**
 * Rebuild cart products from a past order so "Reorder" can reuse the cart's
 * single-vendor rules. Prices stay as the order snapshot, matching the receipt.
 */
export const cartProductsFromOrder = (order) =>
  (order?.items ?? []).map((item) => ({
    id: item.productId,
    lineId: cartLineId(item.productId, item.variantId),
    variantId: item.variantId ?? null,
    variantLabel: item.variantLabel ?? null,
    name: item.name,
    price: Number(item.price) || 0,
    qty: Number(item.qty) || 1,
    imageUrl: item.imageUrl || null,
    shopId: order.shopId,
    shopName: order.shopName,
    universityId: order.universityId,
  }));
