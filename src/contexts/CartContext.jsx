import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { addToCart, cartTotals, emptyCart, setItemQuantity } from '../lib/cart';

const STORAGE_KEY = 'barterbite:cart';
const CartContext = createContext(null);

const readStoredCart = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyCart;
    const parsed = JSON.parse(raw);
    if (!parsed?.shop?.shopId || !Array.isArray(parsed.items)) return emptyCart;
    return parsed;
  } catch {
    return emptyCart;
  }
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(readStoredCart);
  // Mirror of the latest cart so helpers can compute the next state and
  // report "replaced" synchronously, even before React re-renders.
  const cartRef = useRef(cart);

  const commit = useCallback((next) => {
    cartRef.current = next;
    setCart(next);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage failures; cart still works for this session.
    }
  }, [cart]);

  // One vendor per order, like Chowdeck. Returns "replaced" when another shop was cleared.
  const addItem = useCallback(
    (product, quantity = 1, variant = null) => {
      const { cart: next, replaced } = addToCart(cartRef.current, product, quantity, variant);
      commit(next);
      return replaced;
    },
    [commit]
  );

  const setQuantity = useCallback(
    (lineId, quantity) => commit(setItemQuantity(cartRef.current, lineId, quantity)),
    [commit]
  );

  const removeItem = useCallback((lineId) => setQuantity(lineId, 0), [setQuantity]);

  const clearCart = useCallback(() => commit(emptyCart), [commit]);

  const value = useMemo(() => {
    const { subtotal, count } = cartTotals(cart);

    return {
      shop: cart.shop,
      items: cart.items,
      subtotal,
      count,
      isEmpty: cart.items.length === 0,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    };
  }, [cart, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
