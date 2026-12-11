import React from 'react';

const VendorCard = ({ shop, university, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    className="group flex min-w-[15rem] flex-1 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-lg"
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
    </div>

    <div className="space-y-1 p-3">
      <h3 className="truncate text-sm font-bold text-gray-900">{shop.name}</h3>
      <p className="line-clamp-1 text-xs text-gray-500">{shop.description || 'Campus vendor'}</p>
      <div className="flex items-center gap-2 pt-1 text-[11px] text-gray-500">
        <span>🛵 ₦{Number(shop.deliveryFee) > 0 ? Number(shop.deliveryFee).toLocaleString() : 'Pickup'}</span>
        {university && <span className="truncate">📍 {university.short}</span>}
      </div>
    </div>
  </button>
);

export default VendorCard;
