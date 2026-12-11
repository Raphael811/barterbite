import React, { useEffect, useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard';
import VendorCard from '../components/VendorCard';
import ErrorBanner from '../components/ErrorBanner';
import { useCampus } from '../contexts/CampusContext';
import { useCart } from '../contexts/CartContext';
import { productCategories } from '../data/categories';
import { getUniversity, universities } from '../data/universities';
import { useProducts } from '../hooks/useProducts';
import { useShops } from '../hooks/useShops';

const popularCampuses = ['unilag', 'ui', 'oau', 'unn', 'uniben', 'uniport'];

const Feed = ({ onNavigate, onOpenShop }) => {
  const { universityId, university, setUniversityId } = useCampus();
  const { addItem } = useCart();
  const { shops, loading: shopsLoading, error: shopsError } = useShops(universityId);
  const { products, loading: productsLoading, error: productsError } = useProducts(universityId);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const visibleProducts = useMemo(() => {
    const text = search.trim().toLowerCase();

    return products.filter((product) => {
      if (category && product.category !== category) return false;
      if (!text) return true;
      return [product.name, product.description, product.shopName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(text);
    });
  }, [products, category, search]);

  const handleAdd = (product) => {
    const replaced = addItem(product);
    setNotice(
      replaced
        ? `Cart cleared — ${product.shopName} order started. One vendor per order.`
        : `${product.name} added to cart.`
    );
  };

  const handleTrade = (product) => {
    if (!product.shopWhatsapp) {
      setNotice(`${product.shopName} has not added a WhatsApp number yet.`);
      return;
    }
    const digits = String(product.shopWhatsapp).replace(/\D/g, '');
    const message = `Hi ${product.shopName}, I'd like to trade for ${product.name} on BarterBite.`;
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  if (!universityId) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-orange-400 px-6 py-12 text-white shadow-lg">
          <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
            Your campus. Your vendors. Delivered.
          </h1>
          <p className="mt-3 max-w-lg text-brand-50">
            Pick your university to see shops run by students around you — food, groceries, printing,
            gadgets and more.
          </p>

          <div className="mt-6 max-w-md">
            <label htmlFor="campus-select" className="mb-1 block text-sm font-semibold text-white/90">
              Choose your campus
            </label>
            <div className="flex gap-2">
              <select
                id="campus-select"
                defaultValue=""
                onChange={(event) => setUniversityId(event.target.value)}
                className="w-full rounded-xl border-0 px-3 py-3 text-sm text-gray-900 focus:ring-2 focus:ring-white/60"
              >
                <option value="">Select university</option>
                {universities.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {popularCampuses.map((id) => {
            const option = getUniversity(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => setUniversityId(id)}
                className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:border-brand-300 hover:text-brand-700"
              >
                {option.short}
              </button>
            );
          })}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <div className="flex flex-col gap-3 rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-orange-400 px-5 py-6 text-white shadow-lg sm:flex-row sm:items-center sm:px-8">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/80">
            {university.short} · {university.city}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">What are you buying today?</h1>
          <p className="mt-1 text-sm text-brand-50">Order from students on your campus.</p>
        </div>

        <div className="sm:w-80">
          <label htmlFor="feed-search" className="sr-only">
            Search products
          </label>
          <input
            id="feed-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search jollof, printing, charger…"
            className="w-full rounded-xl border-0 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-white/60"
          />
        </div>
      </div>

      <ErrorBanner message={shopsError ?? productsError} />

      {notice && (
        <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            category === '' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200'
          }`}
        >
          All
        </button>
        {productCategories.map((entry) => (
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

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Vendors on campus</h2>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'seller' })}
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            Open your own shop →
          </button>
        </div>

        {shopsLoading ? (
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-44 min-w-[15rem] animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : shops.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white/60 px-6 py-8 text-center">
            <p className="text-sm font-semibold text-gray-800">No vendors on {university.short} yet</p>
            <p className="mt-1 text-xs text-gray-500">Be the first — open a shop and start selling today.</p>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'seller' })}
              className="mt-3 rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
            >
              Open a shop
            </button>
          </div>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {shops.map((shop) => (
              <VendorCard
                key={shop.id}
                shop={shop}
                university={university}
                onOpen={() => onOpenShop(shop.id)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            {category ? productCategories.find((entry) => entry.id === category)?.label : 'Popular right now'}
          </h2>
          <span className="text-xs text-gray-500">{visibleProducts.length} items</span>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-56 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white/60 px-6 py-10 text-center">
            <div className="text-3xl" aria-hidden="true">
              🍽️
            </div>
            <p className="mt-2 text-sm font-semibold text-gray-800">Nothing here yet</p>
            <p className="text-xs text-gray-500">
              {search || category ? 'Try a different search or category.' : 'Vendors are still stocking their shops.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={handleAdd} onTrade={handleTrade} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Feed;
