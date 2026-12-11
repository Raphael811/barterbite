import React from 'react';
import { categoryEmoji } from '../data/categories';

const currency = (value) => `₦${Number(value || 0).toLocaleString()}`;

const ProductCard = ({ product, onAdd, onTrade }) => {
  const isTrade = product.kind === 'trade';
  const unavailable = product.available === false;

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-card ${
        unavailable ? 'opacity-60' : ''
      }`}
    >
      <div className="relative h-32 bg-gradient-to-br from-gray-50 to-brand-50">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="grid h-full place-items-center text-3xl" aria-hidden="true">
            {categoryEmoji(product.category)}
          </div>
        )}
        {isTrade && (
          <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
            Trade
          </span>
        )}
      </div>

      <div className="space-y-1 p-3">
        <h4 className="truncate text-sm font-semibold text-gray-900">{product.name}</h4>
        <p className="line-clamp-1 text-[11px] text-gray-500">{product.description || product.shopName}</p>

        <div className="flex items-center justify-between pt-1">
          <span className="text-sm font-bold text-gray-900">{isTrade ? 'Swap' : currency(product.price)}</span>

          {isTrade ? (
            <button
              type="button"
              onClick={() => onTrade(product)}
              disabled={unavailable}
              className="rounded-lg border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
            >
              Ask to trade
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(product)}
              disabled={unavailable}
              className="rounded-lg bg-brand-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-brand-600 disabled:opacity-60"
              aria-label={`Add ${product.name} to cart`}
            >
              + Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
