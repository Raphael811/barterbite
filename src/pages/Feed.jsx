import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DealCard from '../components/DealCard';
import ErrorBanner from '../components/ErrorBanner';
import ProductCard from '../components/ProductCard';
import ProductSheet from '../components/ProductSheet';
import TradeRequestModal from '../components/TradeRequestModal';
import VendorCard from '../components/VendorCard';
import { useCampus } from '../contexts/CampusContext';
import { useCart } from '../contexts/CartContext';
import { productCategories } from '../data/categories';
import { universities } from '../data/universities';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { useProducts } from '../hooks/useProducts';
import { useShops } from '../hooks/useShops';
import { isBoosted } from '../lib/boosts';
import { dealShops } from '../lib/deals';
import { clearRecentSearches, readRecentSearches, rememberSearch } from '../lib/recentSearches';

const popularCampuses = ['unilag', 'ui', 'oau', 'unn', 'uniben', 'uniport'];

const Feed = ({ onOpenAuth }) => {
  const navigate = useNavigate();
  const { universityId, university, universities: allCampuses, setUniversityId } = useCampus();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { shops, loading: shopsLoading, error: shopsError } = useShops(universityId);
  const { products, loading: productsLoading, error: productsError } = useProducts(universityId);
  const { favoriteIds, toggleFavorite } = useFavorites(user);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [tradeProduct, setTradeProduct] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(null), 3200);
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

  const visibleShops = useMemo(() => {
    const text = search.trim().toLowerCase();

    return shops.filter((shop) => {
      if (savedOnly && !favoriteIds.has(shop.id)) return false;
      if (openOnly && shop.status !== 'open') return false;
      if (!text) return true;
      return [shop.name, shop.description].filter(Boolean).join(' ').toLowerCase().includes(text);
    });
  }, [shops, savedOnly, openOnly, favoriteIds, search]);

  const sponsoredShops = useMemo(
    () => visibleShops.filter((shop) => shop.status === 'open' && isBoosted(shop)),
    [visibleShops]
  );

  const currentDeals = useMemo(
    () => dealShops(visibleShops.filter((shop) => shop.status === 'open')),
    [visibleShops]
  );

  const regularShops = useMemo(
    () => visibleShops.filter((shop) => !(shop.status === 'open' && isBoosted(shop))),
    [visibleShops]
  );

  const openShop = (shopId) => navigate(`/shop/${shopId}`);

  const handleAdd = (product, quantity = 1, variant = null) => {
    const replaced = addItem(product, quantity, variant);
    const label = variant ? `${product.name} (${variant.label})` : product.name;
    setNotice(
      replaced
        ? `Cart cleared — ${product.shopName} order started. One vendor per order.`
        : `${quantity > 1 ? `${quantity} × ` : ''}${label} added to cart.`
    );
  };

  const handleTrade = (product) => setTradeProduct(product);

  const handleToggleSave = async (shop) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    try {
      const saved = await toggleFavorite(shop);
      setNotice(saved ? `${shop.name} saved to your vendors.` : `${shop.name} removed from saved vendors.`);
    } catch (saveError) {
      setNotice(saveError.message ?? 'Could not update saved vendors.');
    }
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
                {allCampuses.map((option) => (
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
            const option = universities.find((entry) => entry.id === id);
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
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                setRecentSearches(rememberSearch(search));
              }
            }}
            placeholder="Search jollof, printing, charger…"
            className="w-full rounded-xl border-0 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-white/60"
          />
        </div>
      </div>

      <ErrorBanner message={shopsError ?? productsError} />

      {!search && recentSearches.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-gray-500">Recent:</span>
          {recentSearches.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setSearch(term)}
              className="rounded-full border border-gray-200 bg-white px-3 py-1 font-medium text-gray-700 hover:border-brand-300 hover:text-brand-700"
            >
              {term}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setRecentSearches(clearRecentSearches())}
            className="text-gray-400 hover:text-gray-700"
          >
            Clear
          </button>
        </div>
      )}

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

      {!shopsLoading && currentDeals.length > 0 && (
        <section className="mt-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-gray-900">🎟️ Deals on campus</h2>
            <span className="text-xs text-gray-500">Use the vendor's code at checkout</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {currentDeals.slice(0, 6).map((shop) => (
              <DealCard key={`deal-${shop.id}`} shop={shop} onOpen={() => openShop(shop.id)} />
            ))}
          </div>
        </section>
      )}

      {!shopsLoading && sponsoredShops.length > 0 && (
        <section className="mt-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-gray-900">⚡ Sponsored vendors</h2>
            <span className="text-xs text-gray-500">Boosted by vendors on your campus</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {sponsoredShops.slice(0, 4).map((shop) => (
              <VendorCard
                key={`sponsored-${shop.id}`}
                shop={shop}
                university={university}
                onOpen={() => openShop(shop.id)}
                isSaved={favoriteIds.has(shop.id)}
                onToggleSave={() => handleToggleSave(shop)}
                boosted
              />
            ))}
          </div>
        </section>
      )}

      <section className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-gray-900">Vendors on campus</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSavedOnly((current) => !current)}
              aria-pressed={savedOnly}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
                savedOnly ? 'bg-brand-500 text-white ring-brand-500' : 'bg-white text-gray-600 ring-gray-200'
              }`}
            >
              ❤️ Saved{favoriteIds.size > 0 ? ` (${favoriteIds.size})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setOpenOnly((current) => !current)}
              aria-pressed={openOnly}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
                openOnly ? 'bg-emerald-600 text-white ring-emerald-600' : 'bg-white text-gray-600 ring-gray-200'
              }`}
            >
              🟢 Open now
            </button>
            <button
              type="button"
              onClick={() => navigate('/sell')}
              className="hidden text-xs font-semibold text-brand-600 hover:underline sm:inline"
            >
              Open your own shop →
            </button>
          </div>
        </div>

        {shopsLoading ? (
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-44 min-w-[15rem] animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : visibleShops.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white/60 px-6 py-8 text-center">
            {savedOnly || openOnly ? (
              <>
                <p className="text-sm font-semibold text-gray-800">
                  {savedOnly
                    ? favoriteIds.size === 0
                      ? 'No saved vendors yet'
                      : 'No saved vendors on this campus'
                    : 'No vendors are open right now'}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {savedOnly
                    ? 'Tap the heart on a vendor to keep it handy.'
                    : 'Vendors open and close through the day — check back soon.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSavedOnly(false);
                    setOpenOnly(false);
                  }}
                  className="mt-3 rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Show all vendors
                </button>
              </>
            ) : search ? (
              <>
                <p className="text-sm font-semibold text-gray-800">No vendors match “{search}”</p>
                <p className="mt-1 text-xs text-gray-500">Try the product search below, or clear the search.</p>
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="mt-3 rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-gray-800">No vendors on {university.short} yet</p>
                <p className="mt-1 text-xs text-gray-500">Be the first — open a shop and start selling today.</p>
                <button
                  type="button"
                  onClick={() => navigate('/sell')}
                  className="mt-3 rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
                >
                  Open a shop
                </button>
              </>
            )}
          </div>
        ) : regularShops.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-amber-300 bg-amber-50 px-6 py-6 text-center text-xs font-medium text-amber-800">
            Every open vendor here is boosted today — see the Sponsored row above.
          </p>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {regularShops.map((shop) => (
              <VendorCard
                key={shop.id}
                shop={shop}
                university={university}
                onOpen={() => openShop(shop.id)}
                isSaved={favoriteIds.has(shop.id)}
                onToggleSave={() => handleToggleSave(shop)}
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
              <ProductCard
                key={product.id}
                product={product}
                onAdd={handleAdd}
                onTrade={handleTrade}
                onOpen={setSelectedProduct}
              />
            ))}
          </div>
        )}
      </section>

      <ProductSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAdd={handleAdd}
        onTrade={handleTrade}
        onOpenShop={openShop}
      />

      <TradeRequestModal
        product={tradeProduct}
        open={Boolean(tradeProduct)}
        onClose={() => setTradeProduct(null)}
        onViewOrders={() => navigate('/orders')}
      />
    </main>
  );
};

export default Feed;
