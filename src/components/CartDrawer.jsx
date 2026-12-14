import React from 'react';
import { useCart } from '../contexts/CartContext';

const CartDrawer = ({ open, onClose, onCheckout, onBrowse }) => {
  const { shop, items, subtotal, setQuantity, removeItem, clearCart, isEmpty } = useCart();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-gray-900/40">
      <button type="button" aria-label="Close cart" className="flex-1 cursor-default" onClick={onClose} />

      <aside className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <div>
            <h2 className="text-base font-bold text-gray-900">Your cart</h2>
            {shop && <p className="text-xs text-gray-500">from {shop.shopName}</p>}
          </div>
          <button type="button" onClick={onClose} className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {isEmpty ? (
            <div className="py-16 text-center text-sm text-gray-500">
              <div className="text-4xl" aria-hidden="true">
                🛒
              </div>
              <p className="mt-2 font-medium text-gray-700">Your cart is empty</p>
              <p>Add something from a vendor on your campus.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.lineId ?? item.productId}
                  className="flex items-center gap-3 rounded-xl border border-gray-100 p-2"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full place-items-center text-xl" aria-hidden="true">
                        🍽️
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                    {item.variantLabel && (
                      <p className="text-[11px] font-medium text-brand-700">{item.variantLabel}</p>
                    )}
                    <p className="text-xs text-gray-500">₦{item.price.toLocaleString()}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity(item.lineId ?? item.productId, item.qty - 1)}
                      className="h-7 w-7 rounded-md border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50"
                      aria-label={`Remove one ${item.name}`}
                    >
                      −
                    </button>
                    <span className="w-5 text-center text-sm font-semibold">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(item.lineId ?? item.productId, item.qty + 1)}
                      className="h-7 w-7 rounded-md border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50"
                      aria-label={`Add one ${item.name}`}
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.lineId ?? item.productId)}
                    className="ml-1 text-xs text-gray-400 hover:text-red-600"
                    aria-label={`Remove ${item.name}`}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!isEmpty && (
          <div className="space-y-3 border-t border-gray-100 px-4 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="font-bold text-gray-900">₦{subtotal.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={onCheckout}
              className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600"
            >
              Checkout · ₦{subtotal.toLocaleString()}
            </button>
            {shop && onBrowse && (
              <button
                type="button"
                onClick={() => onBrowse(shop.shopId)}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                ＋ Add more from {shop.shopName}
              </button>
            )}
            <button type="button" onClick={clearCart} className="w-full text-xs font-medium text-gray-500 hover:text-red-600">
              Clear cart
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
