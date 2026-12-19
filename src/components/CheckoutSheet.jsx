import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../hooks/useAuth';
import { useOrders } from '../hooks/useOrders';
import { readCheckoutPrefs, saveCheckoutPrefs } from '../lib/checkoutPrefs';
import { prepTimeLabel } from '../lib/eta';
import { isPaystackConfigured, isTestPaymentMode, makeReference, payWithPaystack } from '../lib/paystack';
import { normalizePromoCode, promoDiscount } from '../lib/promo';
import ErrorBanner from './ErrorBanner';
import SaveOrdersPrompt from './SaveOrdersPrompt';

const naira = (value) => `₦${Number(value || 0).toLocaleString()}`;

const CheckoutSheet = ({ open, onClose, onViewOrders }) => {
  const { shop: cartShop, items, subtotal, clearCart } = useCart();
  const { user, signInGuest } = useAuth();
  const { createOrder, updateOrderStatus, markPaid } = useOrders();

  const [shop, setShop] = useState(null);
  const [shopLoading, setShopLoading] = useState(false);
  const [shopError, setShopError] = useState(null);
  const [fulfilment, setFulfilment] = useState('pickup');
  const [pickupPoint, setPickupPoint] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoError, setPromoError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (!open || !cartShop?.shopId) return undefined;

    let active = true;
    setShop(null);
    setShopError(null);
    setShopLoading(true);

    getDoc(doc(db, 'shops', cartShop.shopId))
      .then((snapshot) => {
        if (!active) return;
        if (!snapshot.exists()) {
          setShopError('This shop is no longer available.');
          return;
        }
        const data = { id: snapshot.id, ...snapshot.data() };
        setShop(data);
        setPickupPoint(data.pickupPoints?.[0] ?? '');
        setFulfilment(Number(data.deliveryFee) > 0 ? 'delivery' : 'pickup');
      })
      .catch((loadError) => {
        if (active) setShopError(loadError.message ?? 'Could not load this shop.');
      })
      .finally(() => {
        if (active) setShopLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, cartShop?.shopId]);

  useEffect(() => {
    if (open) {
      const prefs = readCheckoutPrefs();
      setEmail(user?.email ?? '');
      setPhone((current) => current || prefs.phone);
      setAddress((current) => current || prefs.address);
      setError(null);
      setPlacedOrder(null);
      setNote('');
      setPromoInput('');
      setAppliedPromo('');
      setPromoError(null);
    }
  }, [open, user?.email]);

  if (!open) return null;

  const deliveryFee = fulfilment === 'delivery' ? Number(shop?.deliveryFee) || 0 : 0;
  const discount = promoDiscount({
    subtotal,
    code: appliedPromo,
    shopCode: shop?.promoCode,
    percent: shop?.promoPercent,
  });
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const applyPromo = () => {
    const code = normalizePromoCode(promoInput);
    if (!code) {
      setPromoError('Enter a promo code.');
      return;
    }
    if (
      promoDiscount({ subtotal, code, shopCode: shop?.promoCode, percent: shop?.promoPercent }) <= 0
    ) {
      setPromoError('That code is not valid for this vendor.');
      return;
    }
    setAppliedPromo(code);
    setPromoInput(code);
    setPromoError(null);
  };

  const removePromo = () => {
    setAppliedPromo('');
    setPromoInput('');
    setPromoError(null);
  };

  const pickupOptions = shop?.pickupPoints ?? [];
  const hasPickup = pickupOptions.length > 0;
  const hasDelivery = Number(shop?.deliveryFee) > 0;

  const validate = () => {
    if (shopLoading) return 'Still loading shop details. Try again in a moment.';
    if (shopError || !shop) return shopError ?? 'This shop is no longer available.';
    if (shop.status !== 'open') return `${shop.name} is closed right now. Try again when they open.`;
    if (items.length === 0) return 'Your cart is empty.';
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      return 'Enter a phone number for delivery updates (kept private).';
    }
    if (fulfilment === 'pickup') {
      if (!hasPickup) return 'This shop has no pickup points listed yet. Choose delivery or check back soon.';
      if (!pickupPoint) return 'Choose a pickup point.';
    }
    if (fulfilment === 'delivery' && address.trim().length < 5) return 'Add the delivery address (hostel, room, landmark).';
    if (!email.trim()) return 'Enter an email for the payment receipt.';
    if (!isPaystackConfigured && !isTestPaymentMode) return 'Card payments are not set up yet. Try again later.';
    return null;
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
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

      const reference = makeReference();
      const orderId = await createOrder(
        {
          buyerId: buyer.uid,
          buyerName: buyer.displayName || 'Student buyer',
          shopId: shop.id,
          shopName: shop.name,
          shopOwnerId: shop.ownerId,
          universityId: shop.universityId,
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId ?? null,
            variantLabel: item.variantLabel ?? null,
            name: item.name,
            price: item.price,
            qty: item.qty,
          })),
          subtotal,
          deliveryFee,
          discount: discount > 0 ? discount : 0,
          promoCode: discount > 0 ? normalizePromoCode(appliedPromo) : null,
          total,
          prepTime: Number(shop.prepTime) || 0,
          fulfilment,
          pickupPoint: fulfilment === 'pickup' ? pickupPoint : null,
          address: fulfilment === 'delivery' ? address.trim() : null,
          note: note.trim() || null,
          paymentMethod: 'card',
          paymentStatus: 'unpaid',
          paymentReference: null,
        },
        { phone: phone.trim(), email: email.trim() || null }
      );

      try {
        const paidReference = isTestPaymentMode
          ? `TEST-${reference}`
          : await payWithPaystack({
              email: email.trim(),
              amountKobo: total * 100,
              reference,
              metadata: { orderId, shopId: shop.id, buyerId: buyer.uid },
            });

        await markPaid(orderId, paidReference);
        clearCart();
        saveCheckoutPrefs({ phone: phone.trim(), address: address.trim() });
        setPlacedOrder({ id: orderId, total, reference: paidReference, test: isTestPaymentMode });
      } catch (paymentError) {
        if (paymentError.cancelled) {
          await updateOrderStatus(orderId, 'cancelled');
          setError('Payment cancelled. The order was not placed.');
          return;
        }
        setError(paymentError.message);
        return;
      }
    } catch (placeError) {
      setError(placeError.message ?? 'Could not place the order.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-900/50 sm:items-center">
      <div role="dialog" aria-modal="true" aria-label="Checkout" className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:rounded-2xl">
        {placedOrder ? (
          <div className="py-6 text-center">
            <div className="text-5xl" aria-hidden="true">
              🎉
            </div>
            <h2 className="mt-3 text-xl font-bold text-gray-900">Order placed</h2>
            <p className="mt-1 text-sm text-gray-600">
              {shop?.name} has been notified. Total {naira(placedOrder.total)}, paid at checkout.
            </p>
            {placedOrder.test && (
              <p className="mx-auto mt-2 max-w-xs rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
                Test payment. No card was charged.
              </p>
            )}
            <p className="mt-1 text-xs font-medium text-brand-700">
              {prepTimeLabel(shop?.prepTime, fulfilment)}
            </p>
            {placedOrder.reference && (
              <p className="mt-1 text-xs text-gray-400">Ref: {placedOrder.reference}</p>
            )}
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewOrders();
                }}
                className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600"
              >
                Track order
              </button>
              <button type="button" onClick={onClose} className="w-full text-sm font-medium text-gray-500">
                Keep browsing
              </button>
            </div>

            <SaveOrdersPrompt defaultEmail={email} />
          </div>
        ) : (
          <>
            <div className="mb-3 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Checkout</h2>
                <p className="text-xs text-gray-500">{shop?.name ?? cartShop?.shopName}</p>
              </div>
              <button type="button" onClick={onClose} className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100">
                ✕
              </button>
            </div>

            <ErrorBanner message={error} onDismiss={() => setError(null)} />

            {!shop ? (
              <div className="py-12 text-center">
                {shopLoading ? (
                  <>
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-brand-500" />
                    <p className="mt-3 text-sm text-gray-600">Loading {cartShop?.shopName ?? 'shop'}...</p>
                  </>
                ) : (
                  <>
                    <div className="text-4xl" aria-hidden="true">
                      🏪
                    </div>
                    <p className="mt-3 text-sm font-semibold text-gray-900">
                      {shopError ?? 'This shop is no longer available.'}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">Remove the items and order from another vendor.</p>
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-4 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
                    >
                      Close
                    </button>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
              {shop.status !== 'open' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
                  This shop is closed right now. Keep your cart and order when they open.
                </div>
              )}
              <div className="rounded-xl bg-gray-50 p-3">
                <ul className="space-y-1 text-sm">
                  {items.map((item) => (
                    <li
                      key={item.lineId ?? item.productId}
                      className="flex justify-between gap-2 text-gray-700"
                    >
                      <span className="truncate">
                        {item.qty} × {item.name}
                        {item.variantLabel ? `, ${item.variantLabel}` : ''}
                      </span>
                      <span className="shrink-0 font-medium">{naira(item.price * item.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 space-y-1 border-t border-gray-200 pt-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{naira(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery</span>
                    <span>{deliveryFee > 0 ? naira(deliveryFee) : 'Free'}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promo ({appliedPromo})</span>
                      <span>−{naira(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-gray-900">
                    <span>Total</span>
                    <span>{naira(total)}</span>
                  </div>
                </div>
                <p className="mt-2 text-[11px] font-medium text-brand-700">
                  ⏱ {prepTimeLabel(shop?.prepTime, fulfilment)}
                </p>
              </div>

              <div>
                <label htmlFor="checkout-promo" className="mb-1 block text-sm font-medium text-gray-700">
                  Promo code (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    id="checkout-promo"
                    value={promoInput}
                    onChange={(event) => {
                      setPromoInput(event.target.value);
                      setPromoError(null);
                    }}
                    placeholder="e.g. FRESHER10"
                    className="min-w-0 flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm uppercase focus:border-brand-500 focus:outline-none"
                  />
                  {discount > 0 ? (
                    <button
                      type="button"
                      onClick={removePromo}
                      className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={applyPromo}
                      className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
                    >
                      Apply
                    </button>
                  )}
                </div>
                {promoError && <p className="mt-1 text-xs text-red-600">{promoError}</p>}
                {discount > 0 && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    {appliedPromo} applied. {naira(discount)} off your order.
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-gray-800">How do you want it?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: 'pickup',
                      label: 'Pickup',
                      hint: hasPickup ? 'Collect on campus' : 'No pickup points yet',
                    },
                    {
                      id: 'delivery',
                      label: 'Delivery',
                      hint: hasDelivery ? naira(shop.deliveryFee) : 'Not offered',
                    },
                  ].map((option) => {
                    const unavailable =
                      (option.id === 'pickup' && !hasPickup) || (option.id === 'delivery' && !hasDelivery);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setFulfilment(option.id)}
                        className={`rounded-xl border p-3 text-left text-sm disabled:opacity-40 ${
                          fulfilment === option.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200'
                        }`}
                      >
                        <span className="block font-semibold text-gray-900">{option.label}</span>
                        <span className="text-xs text-gray-500">{option.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {fulfilment === 'pickup' && hasPickup ? (
                <div>
                  <label htmlFor="pickup-point" className="mb-1 block text-sm font-medium text-gray-700">
                    Pickup point
                  </label>
                  <select
                    id="pickup-point"
                    value={pickupPoint}
                    onChange={(event) => setPickupPoint(event.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  >
                    {pickupOptions.map((point) => (
                      <option key={point} value={point}>
                        {point}
                      </option>
                    ))}
                  </select>
                </div>
              ) : fulfilment === 'pickup' ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  This shop has not added pickup points yet. Check back soon or choose delivery.
                </p>
              ) : (
                <div>
                  <label htmlFor="delivery-address" className="mb-1 block text-sm font-medium text-gray-700">
                    Delivery address
                  </label>
                  <input
                    id="delivery-address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Hostel, room number, landmark"
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-phone" className="mb-1 block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="080..."
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-gray-400">
                    Private. Shared with the vendor only for delivery, after they accept.
                  </p>
                </div>
                <div>
                  <label htmlFor="checkout-email" className="mb-1 block text-sm font-medium text-gray-700">
                    Email (receipt)
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="checkout-note" className="mb-1 block text-sm font-medium text-gray-700">
                  Note for the vendor (optional)
                </label>
                <textarea
                  id="checkout-note"
                  rows={2}
                  maxLength={140}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Extra pepper, call when you arrive, room number..."
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
                />
                <p className="mt-1 text-right text-[11px] text-gray-400">{note.length}/140</p>
              </div>

              <div>
                <span className="mb-2 block text-sm font-semibold text-gray-800">Payment</span>
                {isTestPaymentMode ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                    <p className="font-semibold">Test payment</p>
                    <p className="text-xs">
                      No card is charged. The order is marked paid so you can test the full flow.
                    </p>
                  </div>
                ) : isPaystackConfigured ? (
                  <div className="rounded-xl border border-brand-200 bg-brand-50 p-3 text-sm">
                    <p className="font-semibold text-gray-900">Pay now with card</p>
                    <p className="text-xs text-gray-600">
                      Secured by Paystack. Payment is taken before the vendor sees the order.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                    <p className="font-semibold">Card payments are not set up yet</p>
                    <p className="text-xs">Add REACT_APP_PAYSTACK_PUBLIC_KEY to enable checkout.</p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={busy || shop.status !== 'open' || (!isPaystackConfigured && !isTestPaymentMode)}
                className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
              >
                {busy ? 'Processing payment...' : `Pay ${naira(total)}`}
              </button>

              {!user && (
                <p className="text-center text-xs text-gray-500">
                  You will be signed in as a guest so the seller can reach you.
                </p>
              )}
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CheckoutSheet;
