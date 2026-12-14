import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import OrderChat from '../components/OrderChat';
import ReviewModal from '../components/ReviewModal';
import SaveOrdersPrompt from '../components/SaveOrdersPrompt';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../hooks/useAuth';
import { useBuyerOrders, useOrders } from '../hooks/useOrders';
import { useBuyerReviews } from '../hooks/useReviews';
import { cartProductsFromOrder } from '../lib/cart';
import { prepTimeLabel } from '../lib/eta';

const steps = ['placed', 'accepted', 'ready', 'completed'];
const stepLabels = {
  placed: 'Order placed',
  accepted: 'Accepted',
  ready: 'Ready',
  completed: 'Completed',
};

const statusTone = {
  placed: 'bg-amber-100 text-amber-800',
  accepted: 'bg-blue-100 text-blue-800',
  ready: 'bg-indigo-100 text-indigo-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
};

const Orders = ({ onOpenAuth, onOpenCart }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { orders, loading, error } = useBuyerOrders(user);
  const { reviewByOrderId, error: reviewsError } = useBuyerReviews(user);
  const { updateOrderStatus } = useOrders();
  const [reviewOrder, setReviewOrder] = useState(null);
  const [chatOrder, setChatOrder] = useState(null);
  const [notice, setNotice] = useState(null);
  const [showSave, setShowSave] = useState(false);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleReorder = (order) => {
    const products = cartProductsFromOrder(order);
    if (products.length === 0) {
      setNotice({ text: 'Those items are no longer available to reorder.' });
      return;
    }

    let replaced = false;
    products.forEach((product) => {
      const variant = product.variantId
        ? { id: product.variantId, label: product.variantLabel, price: product.price }
        : null;
      replaced = addItem(product, product.qty, variant) || replaced;
    });

    setNotice({
      text: replaced
        ? `Cart started for ${order.shopName}. The previous vendor was cleared.`
        : `${products.length} item${products.length === 1 ? '' : 's'} from ${order.shopName} added to your cart.`,
      showCart: true,
    });
  };

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          emoji="🧾"
          title="Sign in to see your orders"
          body="Your order history and delivery status live here."
          action={
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
            >
              Sign in
            </button>
          }
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-10 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-gray-900">Your orders</h1>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-sm font-semibold text-brand-600 hover:underline"
        >
          Order again →
        </button>
      </div>

      {user.isAnonymous && (
        <div className="mb-4 rounded-xl border border-brand-200 bg-brand-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-gray-900">You are ordering as a guest</p>
              <p className="mt-1 text-xs text-gray-600">
                Save these orders and chats so they follow you to a new phone.
              </p>
            </div>
            {!showSave && (
              <button
                type="button"
                onClick={() => setShowSave(true)}
                className="rounded-xl bg-brand-500 px-3 py-2 text-xs font-bold text-white hover:bg-brand-600"
              >
                Save my orders
              </button>
            )}
          </div>
        </div>
      )}

      {showSave && <SaveOrdersPrompt />}

      {error && <ErrorBanner message={error} />}
      {reviewsError && <ErrorBanner message={reviewsError} />}
      {notice && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          <span>{notice.text}</span>
          {notice.showCart && onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700"
            >
              View cart
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-32 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          emoji="🛍️"
          title="No orders yet"
          body="When you order from a campus vendor it will show up here with live status."
          action={
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
            >
              Browse vendors
            </button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => {
            const currentStep = steps.indexOf(order.status);
            const cancelled = order.status === 'cancelled';
            const review = reviewByOrderId[order.id];

            return (
              <li key={order.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{order.shopName}</p>
                    <p className="text-xs text-gray-500">
                      {order.createdAt?.toDate
                        ? order.createdAt.toDate().toLocaleString('en-NG', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Just now'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${statusTone[order.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {cancelled ? 'Cancelled' : stepLabels[order.status] ?? order.status}
                    </span>
                    {order.kind === 'trade' ? (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                        Trade request
                      </span>
                    ) : (
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {order.paymentStatus === 'paid' ? 'Paid at checkout' : 'Payment pending'}
                      </span>
                    )}
                  </div>
                </div>

                {!cancelled && order.kind !== 'trade' && (
                  <div className="mt-3 flex items-center gap-1">
                    {steps.map((step, index) => (
                      <div key={step} className="flex flex-1 flex-col gap-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            index <= currentStep ? 'bg-brand-500' : 'bg-gray-200'
                          }`}
                        />
                        <span className={`text-[10px] ${index <= currentStep ? 'font-semibold text-gray-700' : 'text-gray-400'}`}>
                          {stepLabels[step]}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {!cancelled && order.kind === 'trade' && (
                  <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    🤝 Chat with the vendor here to agree the swap. No phone numbers or WhatsApp
                    needed.
                  </p>
                )}

                <ul className="mt-3 space-y-1 text-sm text-gray-700">
                  {order.items?.map((item) => (
                    <li key={`${item.productId}-${item.variantId ?? 'base'}`} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item.qty} × {item.name}
                        {item.variantLabel ? `, ${item.variantLabel}` : ''}
                      </span>
                      <span className="shrink-0">₦{(item.price * item.qty).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2 text-sm">
                  <span className="text-xs text-gray-500">
                    {order.kind === 'trade'
                      ? '🤝 Trade offer sent through BarterBite'
                      : order.fulfilment === 'delivery'
                        ? `🛵 ${order.address}`
                        : `📌 ${order.pickupPoint}`}
                  </span>
                  <span className="font-bold text-gray-900">
                    {order.kind === 'trade' ? 'Swap' : `₦${Number(order.total).toLocaleString()}`}
                  </span>
                </div>

                {order.note && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    📝 {order.note}
                  </p>
                )}

                {['placed', 'accepted', 'ready'].includes(order.status) && Number(order.prepTime) > 0 && (
                  <p className="mt-1 text-xs font-medium text-brand-700">
                    ⏱ {prepTimeLabel(order.prepTime, order.fulfilment)}
                  </p>
                )}

                {Number(order.discount) > 0 && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    🎟️ {order.promoCode ?? 'Promo'} saved you ₦{Number(order.discount).toLocaleString()}
                  </p>
                )}

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    {order.kind !== 'trade' && (
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
                      >
                        ↻ Reorder
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setChatOrder(order)}
                      className="rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100"
                    >
                      {order.kind === 'trade' ? '💬 Chat about swap' : '💬 Message vendor'}
                    </button>
                    {order.status === 'placed' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'cancelled')}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Cancel order
                      </button>
                    )}
                  </div>

                  {order.status === 'completed' &&
                    (review ? (
                      <span className="text-xs font-semibold text-amber-600">
                        ★ {review.rating}/5. Thanks for reviewing
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setReviewOrder(order)}
                        className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100"
                      >
                        ★ Rate this order
                      </button>
                    ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <OrderChat
        order={chatOrder}
        user={user}
        role="buyer"
        open={Boolean(chatOrder)}
        onClose={() => setChatOrder(null)}
      />

      <ReviewModal
        order={reviewOrder}
        open={Boolean(reviewOrder)}
        onClose={() => setReviewOrder(null)}
        onSubmitted={() => setNotice({ text: 'Review submitted. Thanks for helping other students.' })}
      />
    </main>
  );
};

export default Orders;
