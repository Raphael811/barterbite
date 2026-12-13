import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import { readCheckoutPrefs } from '../lib/checkoutPrefs';
import ErrorBanner from './ErrorBanner';

// Trade offers go through the platform, not WhatsApp. The buyer leaves a phone
// number for platform support, but it is kept private and the vendor replies
// only through the order chat.
const TradeRequestModal = ({ product, open, onClose, onViewOrders, demo = false }) => {
  const { user, signInGuest } = useAuth();
  const { createOrder } = useOrders();
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open) {
      setPhone(readCheckoutPrefs().phone);
      setNote('');
      setError(null);
      setSent(false);
    }
  }, [open, product?.id]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !product) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Enter a phone number for delivery updates (kept private).');
      return;
    }

    if (demo) {
      setSent(true);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      let buyer = user;
      if (!buyer) {
        const credential = await signInGuest();
        buyer = credential?.user ?? null;
      }
      if (!buyer) {
        setError('Could not start a session. Sign in and try again.');
        return;
      }

      await createOrder(
        {
          buyerId: buyer.uid,
          buyerName: buyer.displayName || 'Student buyer',
          shopId: product.shopId,
          shopName: product.shopName,
          shopOwnerId: product.shopOwnerId,
          universityId: product.universityId,
          items: [
            {
              productId: product.id,
              name: product.name,
              price: 0,
              qty: 1,
            },
          ],
          subtotal: 0,
          deliveryFee: 0,
          discount: 0,
          promoCode: null,
          total: 0,
          prepTime: 0,
          kind: 'trade',
          fulfilment: 'pickup',
          pickupPoint: null,
          address: null,
          note: buildTradeNote(product, note),
          paymentMethod: 'cash',
          paymentStatus: 'unpaid',
          paymentReference: null,
        },
        { phone: phone.trim(), email: buyer.email || null }
      );

      setSent(true);
    } catch (submitError) {
      setError(submitError.message ?? 'Could not send the trade request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-900/50 sm:items-center">
      <button type="button" aria-label="Close trade request" className="absolute inset-0 cursor-default" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Trade for ${product.name}`}
        className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl"
      >
        {sent ? (
          <div className="py-4 text-center">
            <div className="text-4xl" aria-hidden="true">
              🤝
            </div>
            <h2 className="mt-3 text-lg font-bold text-gray-900">Trade request sent</h2>
            <p className="mt-1 text-sm text-gray-600">
              {product.shopName} has your offer. Continue in the order chat to agree the swap.
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Your number stays private — this vendor can only reach you in the BarterBite chat.
            </p>
            {demo && (
              <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
                Preview mode — nothing was saved and no number was shared.
              </p>
            )}
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewOrders?.();
                }}
                className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600"
              >
                See my requests
              </button>
              <button type="button" onClick={onClose} className="text-sm font-medium text-gray-500">
                Keep browsing
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-3 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Ask to trade</h2>
                <p className="text-xs text-gray-500">
                  {product.name} · {product.shopName}
                </p>
              </div>
              <button type="button" onClick={onClose} className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100">
                ✕
              </button>
            </div>

            <ErrorBanner message={error} onDismiss={() => setError(null)} />

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="trade-phone" className="mb-1 block text-sm font-medium text-gray-700">
                  Your phone number
                </label>
                <input
                  id="trade-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="080..."
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-gray-400">
                  Kept private — the vendor replies only through BarterBite chat.
                </p>
              </div>

              <div>
                <label htmlFor="trade-note" className="mb-1 block text-sm font-medium text-gray-700">
                  What are you offering? (optional)
                </label>
                <textarea
                  id="trade-note"
                  rows={3}
                  maxLength={180}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="e.g. I can swap a USB-C charger and a data bundle."
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
                <p className="mt-1 text-right text-[11px] text-gray-400">{note.length}/180</p>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {busy ? 'Sending…' : `Send trade request to ${product.shopName}`}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

const buildTradeNote = (product, note) => {
  const base = `Trade offer for ${product.name}`;
  const extra = note.trim();
  return extra ? `${base}: ${extra}` : base;
};

export default TradeRequestModal;
