import React, { useEffect, useMemo, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import ProductCard from '../components/ProductCard';
import { useCart } from '../contexts/CartContext';
import { getCategory, productCategories } from '../data/categories';
import { useProducts } from '../hooks/useProducts';

const Shop = ({ shopId, onBack }) => {
  const { addItem } = useCart();
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [category, setCategory] = useState('');
  const { products } = useProducts(shop?.universityId);

  useEffect(() => {
    let active = true;
    setLoading(true);

    getDoc(doc(db, 'shops', shopId))
      .then((snapshot) => {
        if (!active) return;
        if (!snapshot.exists()) {
          setError('This shop no longer exists.');
        } else {
          setShop({ id: snapshot.id, ...snapshot.data() });
          setError(null);
        }
        setLoading(false);
      })
      .catch((loadError) => {
        if (!active) return;
        setError(loadError.message);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shopId]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const shopProducts = useMemo(
    () =>
      products
        .filter((product) => product.shopId === shopId)
        .filter((product) => !category || product.category === category),
    [products, shopId, category]
  );

  const handleAdd = (product) => {
    const replaced = addItem(product);
    setNotice(
      replaced
        ? `Cart cleared — ${product.shopName} order started. One vendor per order.`
        : `${product.name} added to cart.`
    );
  };

  const handleTrade = (product) => {
    const whatsapp = shop?.whatsapp;
    if (!whatsapp) {
      setNotice('This vendor has not added a WhatsApp number yet.');
      return;
    }
    const digits = String(whatsapp).replace(/\D/g, '');
    const message = `Hi ${shop.name}, I'd like to trade for ${product.name} on BarterBite.`;
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="h-40 animate-pulse rounded-3xl bg-white" />
      </main>
    );
  }

  if (error || !shop) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-center">
        <p className="text-sm text-gray-600">{error ?? 'Shop not found.'}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to feed
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <button type="button" onClick={onBack} className="mb-3 text-sm font-semibold text-gray-600 hover:text-gray-900">
        ← Back
      </button>

      <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-card">
        <div className="relative h-40 bg-gradient-to-br from-brand-100 via-orange-50 to-amber-100 sm:h-52">
          {shop.imageUrl ? (
            <img src={shop.imageUrl} alt={shop.name} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-5xl" aria-hidden="true">
              🏪
            </div>
          )}
          <span
            className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold uppercase ${
              shop.status === 'open' ? 'bg-emerald-500 text-white' : 'bg-gray-900/80 text-white'
            }`}
          >
            {shop.status === 'open' ? 'Open now' : 'Closed'}
          </span>
        </div>

        <div className="space-y-2 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold text-gray-900">{shop.name}</h1>
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
              📍 {shop.universityName}
            </span>
          </div>
          <p className="text-sm text-gray-600">{shop.description || 'Student vendor on campus.'}</p>

          <div className="flex flex-wrap gap-2 pt-1 text-xs text-gray-600">
            <span className="rounded-full bg-gray-50 px-2.5 py-1 ring-1 ring-gray-200">
              🛵 {Number(shop.deliveryFee) > 0 ? `Delivery ₦${Number(shop.deliveryFee).toLocaleString()}` : 'Pickup only'}
            </span>
            {(shop.pickupPoints ?? []).slice(0, 3).map((point) => (
              <span key={point} className="rounded-full bg-gray-50 px-2.5 py-1 ring-1 ring-gray-200">
                📌 {point}
              </span>
            ))}
            {shop.whatsapp && (
              <a
                href={`https://wa.me/${String(shop.whatsapp).replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200"
              >
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {notice && (
        <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {shop.status !== 'open' && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
          This shop is closed right now. You can still browse, but orders may be delayed.
        </div>
      )}

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            category === '' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200'
          }`}
        >
          All menu
        </button>
        {productCategories
          .filter((entry) => products.some((product) => product.shopId === shopId && product.category === entry.id))
          .map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setCategory(category === entry.id ? '' : entry.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                category === entry.id ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200'
              }`}
            >
              {entry.emoji} {entry.label}
            </button>
          ))}
      </div>

      <section className="mt-4">
        {shopProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white/60 px-6 py-10 text-center">
            <div className="text-3xl" aria-hidden="true">
              📦
            </div>
            <p className="mt-2 text-sm font-semibold text-gray-800">Nothing listed yet</p>
            <p className="text-xs text-gray-500">
              {category ? `No ${getCategory(category)?.label.toLowerCase()} items in this shop.` : 'This vendor is still stocking the shop.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {shopProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={handleAdd} onTrade={handleTrade} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Shop;
