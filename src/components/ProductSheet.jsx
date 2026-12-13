import React, { useEffect, useState } from 'react';
import { categoryEmoji, categoryLabel } from '../data/categories';
import { variantsOf, variantPrice } from '../lib/variants';

const naira = (value) => `₦${Number(value || 0).toLocaleString()}`;

const ProductSheet = ({ product, onClose, onAdd, onTrade, onOpenShop, orderingDisabled = false }) => {
  const [quantity, setQuantity] = useState(1);
  const [variantId, setVariantId] = useState('');
  const [shared, setShared] = useState(false);

  const variants = variantsOf(product);

  useEffect(() => {
    setQuantity(1);
    setShared(false);
    setVariantId(variantsOf(product)[0]?.id ?? '');
  }, [product?.id]);

  useEffect(() => {
    if (!product) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const isTrade = product.kind === 'trade';
  const unavailable = product.available === false;
  const selectedVariant = variants.find((variant) => variant.id === variantId) ?? variants[0] ?? null;
  const unitPrice = variantPrice(product, selectedVariant);

  const handleShare = async () => {
    const url = `${window.location.origin}/shop/${product.shopId}?product=${product.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: `${product.name} on BarterBite`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
    } catch {
      setShared(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-900/50 sm:items-center">
      <button type="button" aria-label="Close product" className="absolute inset-0 cursor-default" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="relative h-56 bg-gradient-to-br from-brand-50 to-amber-50">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-6xl" aria-hidden="true">
              {categoryEmoji(product.category)}
            </div>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-gray-600 shadow-sm hover:bg-white"
          >
            ✕
          </button>
          {isTrade && (
            <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold uppercase text-white">
              Open to trade
            </span>
          )}
          {unavailable && (
            <span className="absolute left-3 bottom-3 rounded-full bg-gray-900/80 px-2.5 py-1 text-[11px] font-bold uppercase text-white">
              Sold out
            </span>
          )}
        </div>

        <div className="space-y-4 p-5">
          <div>
            <button
              type="button"
              onClick={() => onOpenShop(product.shopId)}
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              {product.shopName} →
            </button>
            <h2 className="mt-1 text-xl font-extrabold text-gray-900">{product.name}</h2>
            <p className="mt-0.5 text-xs uppercase tracking-wide text-gray-400">
              {categoryLabel(product.category)}
            </p>
          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">
            {product.description || 'No description from the vendor yet.'}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleShare}
              className="text-xs font-semibold text-gray-500 hover:text-gray-900"
            >
              🔗 Share this item
            </button>
            {shared && <span className="text-xs font-semibold text-emerald-600">Link copied</span>}
          </div>

          {!isTrade && variants.length > 0 && (
            <div className="border-t border-gray-100 pt-4">
              <p className="text-sm font-semibold text-gray-900">Choose a portion</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const selected = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setVariantId(variant.id)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                        selected
                          ? 'border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-500'
                          : 'border-gray-200 text-gray-600 hover:border-brand-300'
                      }`}
                    >
                      <span className="block">{variant.label}</span>
                      <span className="block text-[11px] font-bold">{naira(variant.price)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <span className="text-lg font-extrabold text-gray-900">{isTrade ? 'Swap' : naira(unitPrice)}</span>

            {!isTrade && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity <= 1}
                  className="h-9 w-9 rounded-xl border border-gray-200 text-lg font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-6 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.min(20, current + 1))}
                  disabled={quantity >= 20}
                  className="h-9 w-9 rounded-xl border border-gray-200 text-lg font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            )}
          </div>

          {isTrade ? (
            <button
              type="button"
              onClick={() => onTrade(product)}
              disabled={unavailable}
              className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              Ask {product.shopName} to trade
            </button>
          ) : (
            <button
              type="button"
              disabled={unavailable || orderingDisabled}
              onClick={() => {
                onAdd(product, quantity, selectedVariant);
                onClose();
              }}
              className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
            >
              {orderingDisabled
                ? 'Shop closed — try later'
                : unavailable
                  ? 'Sold out'
                  : `Add ${quantity} to cart · ${naira(unitPrice * quantity)}`}
            </button>
          )}

          <p className="pb-1 text-center text-[11px] text-gray-400">
            Pay on pickup/delivery or by card at checkout.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProductSheet;
