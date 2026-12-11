// Pure cart helpers. Kept separate from React so the single-vendor rule and
// totals can be unit tested without a DOM.

export const emptyCart = { shop: null, items: [] };

const toCartItem = (product, quantity) => ({
  productId: product.id,
  name: product.name,
  price: Number(product.price) || 0,
  imageUrl: product.imageUrl || null,
  qty: quantity,
});

/**
 * Add a product to the cart. A cart only ever holds one vendor's items, so
 * adding from a different shop clears what was there and starts over.
 * Returns the next cart plus whether an existing vendor was replaced.
 */
export const addToCart = (cart, product, quantity = 1) => {
  const current = cart ?? emptyCart;
  const shop = {
    shopId: product.shopId,
    shopName: product.shopName,
    universityId: product.universityId,
  };

  const sameShop = current.shop?.shopId === shop.shopId;
  const replaced = Boolean(current.shop) && !sameShop;
  const baseItems = sameShop ? current.items : [];

  const existing = baseItems.find((item) => item.productId === product.id);
  const items = existing
    ? baseItems.map((item) =>
        item.productId === product.id ? { ...item, qty: item.qty + quantity } : item
      )
    : [...baseItems, toCartItem(product, quantity)];

  return { cart: { shop, items }, replaced };
};

/** Set an item's quantity; a quantity of zero or less removes it. */
export const setItemQuantity = (cart, productId, quantity) => {
  const current = cart ?? emptyCart;

  return {
    ...current,
    items:
      quantity <= 0
        ? current.items.filter((item) => item.productId !== productId)
        : current.items.map((item) =>
            item.productId === productId ? { ...item, qty: quantity } : item
          ),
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
    name: item.name,
    price: Number(item.price) || 0,
    qty: Number(item.qty) || 1,
    imageUrl: item.imageUrl || null,
    shopId: order.shopId,
    shopName: order.shopName,
    universityId: order.universityId,
  }));
