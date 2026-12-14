import React from 'react';
import { useCart } from '../contexts/CartContext';

// A persistent "View cart" bar, the way delivery apps keep the basket one tap
// away. On mobile it sits above the bottom nav; on desktop it floats bottom
// right. `preview` renders a static sample for the UI gallery.
const CartBar = ({ onOpen, preview = null }) => {
  const cart = useCart();
  const count = preview ? preview.count : cart.count;
  const subtotal = preview ? preview.subtotal : cart.subtotal;

  if (!preview && cart.isEmpty) return null;

  return (
    <div
      className={
        preview
          ? 'w-full max-w-sm'
          : 'fixed inset-x-0 bottom-16 z-40 px-4 pb-2 lg:bottom-6 lg:left-auto lg:right-6 lg:px-0 lg:pb-0'
      }
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center justify-between gap-3 rounded-2xl bg-gray-900 px-4 py-3 text-white shadow-2xl ring-1 ring-black/10 transition hover:bg-gray-800 lg:w-auto lg:min-w-[19rem]"
        aria-label={`View cart, ${count} items, ₦${Number(subtotal).toLocaleString()}`}
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-brand-500 px-1 text-xs font-bold">
            {count}
          </span>
          View cart
        </span>
        <span className="text-sm font-bold">₦{Number(subtotal).toLocaleString()}</span>
      </button>
    </div>
  );
};

export default CartBar;
