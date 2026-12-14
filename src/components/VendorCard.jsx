import React from 'react';
import { prepTimeLabel } from '../lib/eta';

const VendorCard = ({ shop, university, onOpen, isSaved, onToggleSave, boosted = false }) => (
  <div className="group relative flex min-w-[15rem] flex-1">
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white text-left shadow-card transition group-hover:-translate-y-0.5 group-hover:shadow-lg"
    >
      <div className="relative h-28 bg-gradient-to-br from-brand-100 via-orange-50 to-amber-100">
        {shop.imageUrl ? (
          <img src={shop.imageUrl} alt={shop.name} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="grid h-full place-items-center text-4xl" aria-hidden="true">
            🏪
          </div>
        )}
        <span
          className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
            shop.status === 'open' ? 'bg-emerald-500 text-white' : 'bg-gray-900/75 text-white'
          }`}
        >
          {shop.status === 'open' ? 'Open' : 'Closed'}
        </span>
        {boosted && (
          <span className="absolute bottom-2 left-2 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-950 shadow-sm">
            ⚡ Sponsored
          </span>
        )}
      </div>

      <div className="space-y-1 p-3">
        <h3 className="truncate text-sm font-bold text-gray-900">{shop.name}</h3>
        <p className="line-clamp-1 text-xs text-gray-500">{shop.description || 'Campus vendor'}</p>
        <div className="flex items-center gap-2 pt-1 text-[11px] text-gray-500">
          <span>🛵 ₦{Number(shop.deliveryFee) > 0 ? Number(shop.deliveryFee).toLocaleString() : 'Pickup'}</span>
          <span aria-hidden="true">·</span>
          <span>⏱ {prepTimeLabel(shop.prepTime)}</span>
          {university && <span className="truncate">📍 {university.short}</span>}
        </div>
      </div>
    </button>

    <button
      type="button"
      onClick={onToggleSave}
      aria-label={isSaved ? `Remove ${shop.name} from saved vendors` : `Save ${shop.name}`}
      aria-pressed={Boolean(isSaved)}
      className={`absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full text-sm shadow-sm ring-1 transition ${
        isSaved
          ? 'bg-white text-brand-600 ring-brand-200'
          : 'bg-white/85 text-gray-500 ring-white/60 hover:text-brand-600'
      }`}
    >
      {isSaved ? '❤️' : '🤍'}
    </button>
  </div>
);

export default VendorCard;
