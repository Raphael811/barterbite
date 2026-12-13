import React, { useState } from 'react';
import ErrorBanner from './ErrorBanner';
import {
  boostDaysLeft,
  boostPlans,
  boostUntilLabel,
  findBoostPlan,
  isBoosted,
  nextBoostEnd,
} from '../lib/boosts';
import { isPaystackConfigured, makeReference, payWithPaystack } from '../lib/paystack';

const naira = (value) => `₦${Number(value || 0).toLocaleString()}`;

// Paid placement for a shop. In `demo` mode nothing is charged or saved, so the
// preview page can show the full seller flow with sample data.
const BoostPanel = ({ shop, user, onSave, demo = false }) => {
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

    if (demo) {
      setDone(true);
      setBusy(false);
      return;
    }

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
            ⚡ {shop.name} is boosted for {plan.label}.
            {demo ? ' Preview only — no payment was taken.' : ' Check the Sponsored row on the feed.'}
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
          {demo || !isPaystackConfigured
            ? 'Card payments are not configured in this build, so boosts activate without a charge.'
            : 'Payments are handled by Paystack. Boosted placement is not a guarantee of sales.'}
        </p>
        <p className="mt-1 text-center text-[11px] text-gray-400">
          Only the Sponsored row is paid placement — search results and rankings stay honest.
        </p>
      </div>
    </section>
  );
};

export default BoostPanel;
