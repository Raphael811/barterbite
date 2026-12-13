import React from 'react';
import { categoryEmoji } from '../data/categories';
import { hasVariants, priceLabel } from '../lib/variants';

const currency = (value) => `₦${Number(value || 0).toLocaleString()}`;

const ProductCard = ({ product, onAdd, onTrade, onOpen, orderingDisabled = false }) => {
  const isTrade = product.kind === 'trade';
  const unavailable = product.available === false;
  const portioned = hasVariants(product);

  return (
    <article
      className={`overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-card ${
        unavailable ? 'opacity-60' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        aria-label={`View ${product.name}`}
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
          {unavailable && (
            <span className="absolute inset-x-0 bottom-0 bg-gray-900/70 py-0.5 text-center text-[10px] font-bold uppercase text-white">
              Sold out
            </span>
          )}
        </div>

        <div className="space-y-1 px-3 pt-2">
          <h4 className="truncate text-sm font-semibold text-gray-900">{product.name}</h4>
          <p className="line-clamp-1 text-[11px] text-gray-500">{product.description || product.shopName}</p>
        </div>
      </button>

      <div className="flex items-center justify-between px-3 pb-3 pt-1">
        <span className="text-sm font-bold text-gray-900">
          {isTrade ? 'Swap' : portioned ? priceLabel(product) : currency(product.price)}
        </span>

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
            onClick={() => (portioned ? onOpen(product) : onAdd(product))}
            disabled={unavailable || orderingDisabled}
            className="rounded-lg bg-brand-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-brand-600 disabled:opacity-60"
            aria-label={
              orderingDisabled
                ? `${product.shopName} is closed`
                : portioned
                  ? `Choose a portion of ${product.name}`
                  : `Add ${product.name} to cart`
            }
          >
            {orderingDisabled ? 'Closed' : portioned ? 'Choose' : '+ Add'}
          </button>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
