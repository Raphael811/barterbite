import React from 'react';
import { dealCode, dealLabel } from '../lib/deals';
import { prepTimeLabel } from '../lib/eta';

// Feed rail card for a vendor running a promo. The code is the vendor's own,
// and the same one checkout validates, so the offer on the card always works.
const DealCard = ({ shop, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    className="group flex min-w-[16rem] flex-1 flex-col gap-2 rounded-2xl border border-dashed border-amber-300 bg-gradient-to-br from-amber-50 to-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    aria-label={`${shop.name} — ${dealLabel(shop)} with code ${dealCode(shop)}`}
  >
    <div className="flex items-center justify-between gap-2">
      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-950">
        {dealLabel(shop)}
      </span>
      <span className="text-[11px] font-medium text-gray-500">⏱ {prepTimeLabel(shop.prepTime)}</span>
    </div>

    <div>
      <p className="truncate text-sm font-bold text-gray-900">{shop.name}</p>
      <p className="line-clamp-1 text-xs text-gray-500">{shop.description || 'Campus vendor'}</p>
    </div>

    <div className="mt-auto flex items-center justify-between gap-2">
      <span className="rounded-lg bg-white px-2 py-1 font-mono text-[11px] font-bold tracking-wider text-amber-800 ring-1 ring-amber-200">
        {dealCode(shop)}
      </span>
      <span className="text-xs font-semibold text-brand-700 group-hover:underline">Order now →</span>
    </div>
  </button>
);

export default DealCard;
