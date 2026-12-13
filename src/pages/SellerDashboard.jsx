import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import { useCampus } from '../contexts/CampusContext';
import { productCategories } from '../data/categories';
import { campusSpots } from '../data/universities';
import { useAuth } from '../hooks/useAuth';
import { useOrders, useSellerOrders } from '../hooks/useOrders';
import { useProducts } from '../hooks/useProducts';
import { useMyShop, useShops } from '../hooks/useShops';
import { summarizeOrders } from '../lib/analytics';
import { boostDaysLeft, boostPlans, boostUntilLabel, findBoostPlan, isBoosted, nextBoostEnd } from '../lib/boosts';
import { prepTimeLabel } from '../lib/eta';
import { isPaystackConfigured, makeReference, payWithPaystack } from '../lib/paystack';
import { normalizePromoCode } from '../lib/promo';
import { uploadImage } from '../utils/uploadImage';

const naira = (value) => `₦${Number(value || 0).toLocaleString()}`;

const ToggleChips = ({ options, selected, onToggle }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((option) => {
      const active = selected.includes(option);
      return (
        <button
          key={option}
          type="button"
          onClick={() => onToggle(option)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
            active ? 'bg-brand-500 text-white ring-brand-500' : 'bg-white text-gray-600 ring-gray-200'
          }`}
        >
          {option}
        </button>
      );
    })}
  </div>
);

const ShopSetup = ({ user, onCreate, defaultUniversityId, actionError, onDismissError }) => {
  const { universities } = useCampus();
  const [form, setForm] = useState({
    name: '',
    description: '',
    deliveryFee: '',
    universityId: defaultUniversityId || '',
  });
  const [pickups, setPickups] = useState(['Main Gate']);
  const [imageFile, setImageFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const update = (patch) => setForm((current) => ({ ...current, ...patch }));

  const togglePickup = (point) =>
    setPickups((current) =>
      current.includes(point) ? current.filter((entry) => entry !== point) : [...current, point]
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 3) return setError('Give your shop a name (3+ characters).');
    if (!form.universityId) return setError('Choose your campus.');
    if (pickups.length === 0) return setError('Add at least one pickup point.');

    setBusy(true);
    setError(null);
    try {
      const imageUrl = imageFile ? await uploadImage(imageFile, user.uid, 'shops') : null;
      const university = universities.find((entry) => entry.id === form.universityId);
      await onCreate(
        {
          ...form,
          pickupPoints: pickups,
          universityName: university?.name ?? '',
          imageUrl,
        },
        user
      );
    } catch (submitError) {
      setError(submitError.message ?? 'Could not open the shop.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Open your shop</h2>
        <p className="text-xs text-gray-500">Sell to students on your campus. You set prices, pickup points and delivery.</p>
      </div>

      <ErrorBanner
        message={error ?? actionError}
        onDismiss={() => {
          setError(null);
          onDismissError?.();
        }}
      />

      <div>
        <label htmlFor="shop-name" className="mb-1 block text-sm font-medium text-gray-700">
          Shop name
        </label>
        <input
          id="shop-name"
          value={form.name}
          onChange={(event) => update({ name: event.target.value })}
          placeholder="e.g. Tola's Kitchen"
          className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="shop-description" className="mb-1 block text-sm font-medium text-gray-700">
          What do you sell?
        </label>
        <textarea
          id="shop-description"
          rows={2}
          value={form.description}
          onChange={(event) => update({ description: event.target.value })}
          placeholder="Hot jollof, small chops, drinks — delivered to your hostel."
          className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="shop-campus" className="mb-1 block text-sm font-medium text-gray-700">
            Campus
          </label>
          <select
            id="shop-campus"
            value={form.universityId}
            onChange={(event) => update({ universityId: event.target.value })}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          >
            <option value="">Select university</option>
            {universities.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="shop-fee" className="mb-1 block text-sm font-medium text-gray-700">
            Delivery fee (₦, 0 = pickup only)
          </label>
          <input
            id="shop-fee"
            type="number"
            min="0"
            step="50"
            value={form.deliveryFee}
            onChange={(event) => update({ deliveryFee: event.target.value })}
            placeholder="500"
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-gray-700">Pickup points on campus</span>
        <ToggleChips options={campusSpots} selected={pickups} onToggle={togglePickup} />
      </div>

      <div>
        <label htmlFor="shop-image" className="mb-1 block text-sm font-medium text-gray-700">
          Shop photo (optional)
        </label>
        <input
          id="shop-image"
          type="file"
          accept="image/*"
          onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
          className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-brand-700"
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
      >
        {busy ? 'Opening shop…' : 'Open shop'}
      </button>
    </form>
  );
};

const ProductForm = ({ shop, user, onCreate }) => {
  const [form, setForm] = useState({ name: '', description: '', price: '', kind: 'sale', category: 'food' });
  const [imageFile, setImageFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const update = (patch) => setForm((current) => ({ ...current, ...patch }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) return setError('Give the product a name.');
    if (form.kind === 'sale' && !(Number(form.price) > 0)) return setError('Set a price for a sale item.');

    setBusy(true);
    setError(null);
    try {
      const imageUrl = imageFile ? await uploadImage(imageFile, user.uid, 'products') : null;
      await onCreate({ ...form, price: form.kind === 'trade' ? 0 : form.price, imageUrl }, shop, user);
      setForm({ name: '', description: '', price: '', kind: 'sale', category: 'food' });
      setImageFile(null);
      event.target.reset();
    } catch (submitError) {
      setError(submitError.message ?? 'Could not add the product.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-card">
      <h3 className="text-sm font-bold text-gray-900">Add a product</h3>
      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          value={form.name}
          onChange={(event) => update({ name: event.target.value })}
          placeholder="Product name"
          aria-label="Product name"
          className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
        <select
          value={form.category}
          onChange={(event) => update({ category: event.target.value })}
          aria-label="Category"
          className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        >
          {productCategories.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.emoji} {entry.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex rounded-xl border border-gray-300 p-1 sm:col-span-1">
          {['sale', 'trade'].map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => update({ kind })}
              className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-semibold ${
                form.kind === kind ? 'bg-brand-500 text-white' : 'text-gray-600'
              }`}
            >
              {kind === 'sale' ? 'For sale' : 'For trade'}
            </button>
          ))}
        </div>

        {form.kind === 'sale' && (
          <input
            type="number"
            min="0"
            step="50"
            value={form.price}
            onChange={(event) => update({ price: event.target.value })}
            placeholder="Price ₦"
            aria-label="Price"
            className="rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        )}

        <input
          type="file"
          accept="image/*"
          onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
          aria-label="Product photo"
          className="rounded-xl border border-gray-300 px-3 py-2 text-xs text-gray-600 file:mr-2 file:rounded-md file:border-0 file:bg-brand-50 file:px-2 file:py-1 file:text-xs file:font-medium file:text-brand-700"
        />
      </div>

      <textarea
        rows={2}
        value={form.description}
        onChange={(event) => update({ description: event.target.value })}
        placeholder="Short description (portion, size, condition…)"
        aria-label="Description"
        className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
      />

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-gray-800 disabled:opacity-60"
      >
        {busy ? 'Adding…' : 'Add product'}
      </button>
    </form>
  );
};

const SellerOrders = ({ orders, loading, onStatus }) => (
  <div className="space-y-3">
    {loading ? (
      <div className="h-28 animate-pulse rounded-2xl bg-white" />
    ) : orders.length === 0 ? (
      <EmptyState emoji="📦" title="No orders yet" body="New orders from students will appear here." />
    ) : (
      orders.map((order) => (
        <article key={order.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-gray-900">{order.buyerName}</p>
              <a href={`tel:${order.buyerPhone}`} className="text-xs font-medium text-brand-600">
                📞 {order.buyerPhone}
              </a>
            </div>
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-bold uppercase text-gray-700">
              {order.kind === 'trade' ? 'Trade' : order.status}
            </span>
          </div>

          <ul className="mt-2 space-y-1 text-sm text-gray-700">
            {order.items?.map((item) => (
              <li key={item.productId} className="flex justify-between gap-2">
                <span className="truncate">
                  {item.qty} × {item.name}
                </span>
                <span>₦{(item.price * item.qty).toLocaleString()}</span>
              </li>
            ))}
          </ul>

          <p className="mt-2 text-xs text-gray-500">
            {order.kind === 'trade'
              ? '🤝 Trade request — contact the buyer to agree the swap.'
              : `${order.fulfilment === 'delivery' ? `🛵 Deliver to: ${order.address}` : `📌 Pickup: ${order.pickupPoint}`} · ${
                  order.paymentStatus === 'paid'
                    ? 'Paid'
                    : 'Pay on ' + (order.fulfilment === 'delivery' ? 'delivery' : 'pickup')
                }`}
          </p>

          {['placed', 'accepted'].includes(order.status) && Number(order.prepTime) > 0 && (
            <p className="mt-1 text-xs font-medium text-brand-700">
              ⏱ {prepTimeLabel(order.prepTime, order.fulfilment)}
            </p>
          )}

          {order.note && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">📝 {order.note}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-gray-900">
              {order.kind === 'trade' ? 'Swap' : naira(order.total)}
            </span>
            {order.status === 'placed' && (
              <button
                type="button"
                onClick={() => onStatus(order.id, 'accepted')}
                className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-600"
              >
                Accept
              </button>
            )}
            {order.kind !== 'trade' && order.status === 'accepted' && (
              <button
                type="button"
                onClick={() => onStatus(order.id, 'ready')}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Mark ready
              </button>
            )}
            {order.kind === 'trade' && order.status === 'accepted' && (
              <button
                type="button"
                onClick={() => onStatus(order.id, 'completed')}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Mark swapped
              </button>
            )}
            {order.kind !== 'trade' && order.status === 'ready' && (
              <button
                type="button"
                onClick={() => onStatus(order.id, 'completed')}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Complete
              </button>
            )}
            {['placed', 'accepted'].includes(order.status) && (
              <button
                type="button"
                onClick={() => onStatus(order.id, 'cancelled')}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                Cancel
              </button>
            )}
          </div>
        </article>
      ))
    )}
  </div>
);

const ShopSettings = ({ shop, onSave }) => {
  const [fee, setFee] = useState(String(shop.deliveryFee ?? 0));
  const [prep, setPrep] = useState(String(shop.prepTime ?? 20));
  const [promoCode, setPromoCode] = useState(shop.promoCode ?? '');
  const [promoPercent, setPromoPercent] = useState(String(shop.promoPercent ?? 0));
  const [pickups, setPickups] = useState(shop.pickupPoints ?? []);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const togglePickup = (point) =>
    setPickups((current) =>
      current.includes(point) ? current.filter((entry) => entry !== point) : [...current, point]
    );

  const handleSave = async (event) => {
    event.preventDefault();
    const code = normalizePromoCode(promoCode);
    setBusy(true);
    await onSave({
      deliveryFee: Number(fee) || 0,
      prepTime: Math.max(0, Math.round(Number(prep) || 0)),
      promoCode: code || null,
      promoPercent: code ? Math.min(100, Math.max(0, Number(promoPercent) || 0)) : 0,
      pickupPoints: pickups,
    });
    setBusy(false);
    setSaved(true);
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
      {saved && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          Saved.
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="settings-fee" className="mb-1 block text-sm font-medium text-gray-700">
            Delivery fee (₦, 0 = pickup only)
          </label>
          <input
            id="settings-fee"
            type="number"
            min="0"
            step="50"
            value={fee}
            onChange={(event) => setFee(event.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="settings-prep" className="mb-1 block text-sm font-medium text-gray-700">
            Prep time (minutes)
          </label>
          <input
            id="settings-prep"
            type="number"
            min="0"
            step="5"
            value={prep}
            onChange={(event) => setPrep(event.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 p-3">
        <p className="text-sm font-semibold text-gray-800">Promo code</p>
        <p className="text-xs text-gray-500">
          Buyers enter this at checkout for a percentage off the item subtotal. Leave the code empty to
          turn promos off.
        </p>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="settings-promo-code" className="mb-1 block text-sm font-medium text-gray-700">
              Code
            </label>
            <input
              id="settings-promo-code"
              value={promoCode}
              onChange={(event) => setPromoCode(event.target.value)}
              placeholder="e.g. FRESHER10"
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm uppercase focus:border-brand-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="settings-promo-percent" className="mb-1 block text-sm font-medium text-gray-700">
              Discount (%)
            </label>
            <input
              id="settings-promo-percent"
              type="number"
              min="0"
              max="100"
              value={promoPercent}
              onChange={(event) => setPromoPercent(event.target.value)}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-gray-700">Pickup points</span>
        <ToggleChips options={campusSpots} selected={pickups} onToggle={togglePickup} />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-gray-800 disabled:opacity-60"
      >
        {busy ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  );
};

const BoostPanel = ({ shop, user, onSave }) => {
  const [planId, setPlanId] = useState('7d');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  const active = isBoosted(shop);
  const remaining = boostDaysLeft(shop);
  const plan = findBoostPlan(planId);

  const handleBoost = async () => {
    if (!plan) return;
    setBusy(true);
    setError(null);
    setDone(false);

    let reference = null;
    try {
      if (isPaystackConfigured) {
        if (!user?.email) {
          throw new Error('Add an email to your account before paying by card.');
        }
        reference = makeReference();
        await payWithPaystack({
          email: user.email,
          amountKobo: plan.price * 100,
          reference,
          metadata: { type: 'shop_boost', shopId: shop.id, plan: plan.id, days: plan.days },
        });
      }

      await onSave({
        boostUntil: nextBoostEnd(shop, plan.days),
        boostPlan: plan.id,
        boostReference: reference,
      });
      setDone(true);
    } catch (paymentError) {
      if (paymentError.cancelled) {
        setError('Payment cancelled — your shop was not boosted.');
      } else {
        setError(paymentError.message ?? 'Could not boost the shop.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-brand-500 p-5 text-white shadow-card">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/80">Paid placement</p>
        <h2 className="mt-1 text-xl font-extrabold">⚡ Boost your shop</h2>
        <p className="mt-1 max-w-xl text-sm text-white/90">
          Put your shop in the Sponsored row at the top of the campus feed, so students see you
          before anyone else.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-gray-900">
              {active ? `Boosted until ${boostUntilLabel(shop)}` : 'Not boosted right now'}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {active
                ? `${remaining} ${remaining === 1 ? 'day' : 'days'} left. Boosting again adds to this time.`
                : 'Boosted shops appear first in the Sponsored row while they are open.'}
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${
              active ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {active ? '⚡ Active' : 'Standard'}
          </span>
        </div>

        {shop.status !== 'open' && (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            Your shop is closed, so the Sponsored slot is hidden from buyers until you reopen it.
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
        <h3 className="text-sm font-bold text-gray-900">Choose a boost</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {boostPlans.map((option) => {
            const selected = option.id === planId;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setPlanId(option.id);
                  setDone(false);
                }}
                aria-pressed={selected}
                className={`relative rounded-xl border p-3 text-left transition ${
                  selected
                    ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500'
                    : 'border-gray-200 bg-white hover:border-brand-300'
                }`}
              >
                {option.popular && (
                  <span className="absolute right-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-bold uppercase text-amber-950">
                    Popular
                  </span>
                )}
                <span className="block text-sm font-bold text-gray-900">{option.label}</span>
                <span className="mt-1 block text-lg font-extrabold text-brand-700">{naira(option.price)}</span>
                <span className="mt-0.5 block text-[11px] text-gray-500">{option.note}</span>
              </button>
            );
          })}
        </div>

        <ErrorBanner message={error} onDismiss={() => setError(null)} />

        {done && (
          <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            ⚡ {shop.name} is boosted for {plan.label}. Check the Sponsored row on the feed.
          </p>
        )}

        <button
          type="button"
          onClick={handleBoost}
          disabled={busy || !plan}
          className="mt-4 w-full rounded-xl bg-gray-900 px-4 py-3 text-sm font-bold text-white hover:bg-gray-800 disabled:opacity-60"
        >
          {busy ? 'Processing…' : `Boost for ${plan?.label} · ${naira(plan?.price)}`}
        </button>

        <p className="mt-2 text-center text-[11px] text-gray-500">
          {isPaystackConfigured
            ? 'Payments are handled by Paystack. Boosted placement is not a guarantee of sales.'
            : 'Card payments are not configured in this build, so boosts activate without a charge.'}
        </p>
        <p className="mt-1 text-center text-[11px] text-gray-400">
          Only the Sponsored row is paid placement — search results and rankings stay honest.
        </p>
      </div>
    </section>
  );
};

const SellerDashboard = ({ onOpenAuth }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { universityId } = useCampus();
  const { createShop, updateShop } = useShops(universityId);
  const { shop, loading: shopLoading, error: shopLoadError } = useMyShop(user);
  const { products, createProduct, removeProduct, setProductAvailability } = useProducts(
    shop?.universityId ?? universityId
  );
  const { orders, loading: ordersLoading } = useSellerOrders(user);
  const { updateOrderStatus } = useOrders();
  const [tab, setTab] = useState('products');
  // Kept at this level because a failed shop create can briefly unmount ShopSetup
  // while Firestore rolls back the optimistic write.
  const [shopError, setShopError] = useState(null);

  const handleCreateShop = useCallback(
    async (draft, user) => {
      setShopError(null);
      try {
        await createShop(draft, user);
      } catch (error) {
        setShopError(error.message ?? 'Could not open the shop.');
        throw error;
      }
    },
    [createShop]
  );

  const shopProducts = useMemo(
    () => products.filter((product) => product.shopId === shop?.id),
    [products, shop?.id]
  );

  const insights = useMemo(() => summarizeOrders(orders), [orders]);

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          emoji="🏪"
          title="Sell to your campus"
          body="Create an account, open a shop, and take orders from students around you."
          action={
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
            >
              Sign in to start selling
            </button>
          }
        />
      </main>
    );
  }

  if (user.isAnonymous) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          emoji="🔐"
          title="Guest sessions can't run a shop"
          body="Create a proper account so students can find you again, and so you can manage orders from any device."
          action={
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
            >
              Create an account
            </button>
          }
        />
      </main>
    );
  }

  if (shopLoading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-6">
        <div className="h-32 animate-pulse rounded-2xl bg-white" />
      </main>
    );
  }

  if (!shop) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-6">
        <ShopSetup
          user={user}
          onCreate={handleCreateShop}
          defaultUniversityId={universityId}
          actionError={shopError ?? shopLoadError}
          onDismissError={() => setShopError(null)}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 pb-10 pt-6">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-card">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 overflow-hidden rounded-xl bg-gray-100">
            {shop.imageUrl ? (
              <img src={shop.imageUrl} alt={shop.name} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-xl" aria-hidden="true">
                🏪
              </div>
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">{shop.name}</h1>
            <p className="text-xs text-gray-500">{shop.universityName}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(`/shop/${shop.id}`)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            View shop
          </button>
          <button
            type="button"
            onClick={() => updateShop(shop.id, { status: shop.status === 'open' ? 'closed' : 'open' })}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              shop.status === 'open'
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'bg-gray-100 text-gray-600 ring-1 ring-gray-200'
            }`}
          >
            {shop.status === 'open' ? 'Open · tap to close' : 'Closed · tap to open'}
          </button>
        </div>
      </header>

      <div className="mt-4 flex gap-2">
        {[
          { id: 'products', label: `Products (${shopProducts.length})` },
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'insights', label: 'Insights' },
          { id: 'boost', label: isBoosted(shop) ? '⚡ Boost' : 'Boost' },
          { id: 'settings', label: 'Settings' },
        ].map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setTab(entry.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              tab === entry.id ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200'
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        {tab === 'products' && (
          <>
            <ProductForm shop={shop} user={user} onCreate={createProduct} />

            {shopProducts.length === 0 ? (
              <EmptyState emoji="🧺" title="Your shop is empty" body="Add your first product above." />
            ) : (
              <ul className="space-y-2">
                {shopProducts.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-card"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full place-items-center text-lg" aria-hidden="true">
                          📦
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        {product.kind === 'trade' ? 'Trade' : naira(product.price)} ·{' '}
                        {product.available === false ? 'Hidden' : 'Live'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProductAvailability(product.id, product.available === false)}
                      className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      {product.available === false ? 'Show' : 'Hide'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProduct(product.id)}
                      className="rounded-lg border border-red-200 px-2.5 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {tab === 'orders' && (
          <SellerOrders orders={orders} loading={ordersLoading} onStatus={updateOrderStatus} />
        )}

        {tab === 'insights' && (
          <section className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Orders today', value: insights.todayOrders },
                { label: 'Value today', value: naira(insights.todayValue) },
                { label: 'Needs action', value: insights.pending },
                { label: 'Completed', value: insights.completed },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-card">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{stat.label}</p>
                  <p className="mt-1 text-lg font-extrabold text-gray-900">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
              <h3 className="text-sm font-bold text-gray-900">Top sellers</h3>
              {insights.topProducts.length === 0 ? (
                <p className="mt-2 text-xs text-gray-500">No sales yet. Share your shop link to get your first order.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {insights.topProducts.map((product, index) => (
                    <li key={product.name} className="flex items-center gap-3">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{product.name}</span>
                      <span className="text-xs font-semibold text-gray-500">{product.qty} sold</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50 p-4 text-xs text-brand-800">
              Tip: keep your pickup points and delivery fee current — students filter vendors by how
              fast they can collect an order.
            </div>
          </section>
        )}

        {tab === 'boost' && (
          <BoostPanel shop={shop} user={user} onSave={(patch) => updateShop(shop.id, patch)} />
        )}

        {tab === 'settings' && <ShopSettings shop={shop} onSave={(patch) => updateShop(shop.id, patch)} />}
      </div>
    </main>
  );
};

export default SellerDashboard;
