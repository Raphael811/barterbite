import { addToCart, cartProductsFromOrder, cartTotals, emptyCart, setItemQuantity } from './cart';

const jollof = {
  id: 'p1',
  name: 'Jollof Rice',
  price: 2500,
  shopId: 's1',
  shopName: "Tola's Kitchen",
  universityId: 'unilag',
};

const drink = {
  id: 'p2',
  name: 'Chapman',
  price: 800,
  shopId: 's1',
  shopName: "Tola's Kitchen",
  universityId: 'unilag',
};

const charger = {
  id: 'p3',
  name: 'USB-C charger',
  price: 5000,
  shopId: 's2',
  shopName: 'Campus Gadgets',
  universityId: 'unilag',
};

describe('addToCart', () => {
  it('starts a cart with the first product', () => {
    const { cart, replaced } = addToCart(emptyCart, jollof);

    expect(replaced).toBe(false);
    expect(cart.shop).toEqual({
      shopId: 's1',
      shopName: "Tola's Kitchen",
      universityId: 'unilag',
    });
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0]).toMatchObject({ productId: 'p1', qty: 1, price: 2500 });
  });

  it('increments an existing line instead of duplicating it', () => {
    const first = addToCart(emptyCart, jollof).cart;
    const { cart } = addToCart(first, jollof, 2);

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].qty).toBe(3);
  });

  it('keeps multiple products from the same vendor', () => {
    const first = addToCart(emptyCart, jollof).cart;
    const { cart } = addToCart(first, drink);

    expect(cart.items.map((item) => item.productId)).toEqual(['p1', 'p2']);
  });

  it('clears the cart when adding from another vendor', () => {
    const first = addToCart(emptyCart, jollof).cart;
    const { cart, replaced } = addToCart(first, charger);

    expect(replaced).toBe(true);
    expect(cart.shop.shopId).toBe('s2');
    expect(cart.items.map((item) => item.productId)).toEqual(['p3']);
  });

  it('does not mutate the previous cart', () => {
    const first = addToCart(emptyCart, jollof).cart;
    addToCart(first, drink);

    expect(first.items).toHaveLength(1);
  });

  it('keeps different portions of one product on separate lines', () => {
    const first = addToCart(emptyCart, jollof, 1, { id: 'small', label: 'Small', price: 1200 }).cart;
    const { cart } = addToCart(first, jollof, 2, { id: 'large', label: 'Large', price: 2400 });

    expect(cart.items).toHaveLength(2);
    expect(cart.items[0]).toMatchObject({ lineId: 'p1::small', variantLabel: 'Small', price: 1200 });
    expect(cart.items[1]).toMatchObject({ lineId: 'p1::large', variantLabel: 'Large', price: 2400, qty: 2 });
  });

  it('merges the same portion instead of duplicating it', () => {
    const first = addToCart(emptyCart, jollof, 1, { id: 'small', label: 'Small', price: 1200 }).cart;
    const { cart } = addToCart(first, jollof, 1, { id: 'small', label: 'Small', price: 1200 });

    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].qty).toBe(2);
  });
});

describe('setItemQuantity', () => {
  it('changes a line quantity', () => {
    const cart = addToCart(emptyCart, jollof).cart;
    const next = setItemQuantity(cart, 'p1', 4);

    expect(next.items[0].qty).toBe(4);
  });

  it('removes the line when the quantity reaches zero', () => {
    const cart = addToCart(emptyCart, jollof).cart;
    const next = setItemQuantity(cart, 'p1', 0);

    expect(next.items).toEqual([]);
  });

  it('updates and removes a specific portion line', () => {
    const first = addToCart(emptyCart, jollof, 1, { id: 'small', label: 'Small', price: 1200 }).cart;
    const cart = addToCart(first, jollof, 1, { id: 'large', label: 'Large', price: 2400 }).cart;
    const updated = setItemQuantity(cart, 'p1::small', 3);

    expect(updated.items.find((item) => item.lineId === 'p1::small').qty).toBe(3);
    expect(updated.items.find((item) => item.lineId === 'p1::large').qty).toBe(1);

    const removed = setItemQuantity(updated, 'p1::small', 0);
    expect(removed.items.map((item) => item.lineId)).toEqual(['p1::large']);
  });
});

describe('cartTotals', () => {
  it('sums price by quantity', () => {
    let cart = addToCart(emptyCart, jollof, 2).cart;
    cart = addToCart(cart, drink).cart;

    expect(cartTotals(cart)).toEqual({ subtotal: 5800, count: 3 });
  });

  it('handles an empty cart', () => {
    expect(cartTotals(emptyCart)).toEqual({ subtotal: 0, count: 0 });
  });
});

describe('cartProductsFromOrder', () => {
  it('turns order lines into cart products with their quantities', () => {
    const products = cartProductsFromOrder({
      shopId: 's1',
      shopName: "Tola's Kitchen",
      universityId: 'unilag',
      items: [
        { productId: 'p1', name: 'Jollof Rice', price: 2500, qty: 2 },
        { productId: 'p2', name: 'Chapman', price: 800, qty: 1 },
      ],
    });

    expect(products).toHaveLength(2);
    expect(products[0]).toMatchObject({
      id: 'p1',
      name: 'Jollof Rice',
      price: 2500,
      qty: 2,
      shopId: 's1',
      shopName: "Tola's Kitchen",
      universityId: 'unilag',
    });
  });

  it('handles an order without items', () => {
    expect(cartProductsFromOrder()).toEqual([]);
  });

  it('keeps the chosen portion when rebuilding a past order', () => {
    const [product] = cartProductsFromOrder({
      shopId: 's1',
      shopName: "Tola's Kitchen",
      universityId: 'unilag',
      items: [
        { productId: 'p1', variantId: 'medium', variantLabel: 'Medium', name: 'Jollof Rice', price: 1800, qty: 1 },
      ],
    });

    expect(product).toMatchObject({
      id: 'p1',
      lineId: 'p1::medium',
      variantId: 'medium',
      variantLabel: 'Medium',
      price: 1800,
    });
  });
});
