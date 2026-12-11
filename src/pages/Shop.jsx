import React, { useEffect, useMemo, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import ErrorBanner from '../components/ErrorBanner';
import ProductCard from '../components/ProductCard';
import ProductSheet from '../components/ProductSheet';
import { db } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../contexts/CartContext';
import { getCategory, productCategories } from '../data/categories';
import { useFavorites } from '../hooks/useFavorites';
import { useProducts } from '../hooks/useProducts';
import { useShopReviews } from '../hooks/useReviews';
import { prepTimeLabel } from '../lib/eta';
import { averageRating, ratingStars } from '../lib/reviews';
import { whatsappLink } from '../lib/phone';

const Shop = ({ onOpenAuth }) => {
  const { shopId } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { favoriteIds, toggleFavorite } = useFavorites(user);
  const { reviews, error: reviewsError } = useShopReviews(shopId);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [category, setCategory] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { products, error: productsError } = useProducts(shop?.universityId);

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
    const timer = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  const shopProducts = useMemo(
    () =>
      products
        .filter((product) => product.shopId === shopId)
        .filter((product) => !category || product.category === category),
    [products, shopId, category]
  );

  // Deep links like /shop/:id?product=:productId open the detail sheet, so a
  // shared item lands on the exact product instead of just the storefront.
  useEffect(() => {
    const productId = searchParams.get('product');
    if (!productId || products.length === 0) return;
    const match = products.find((product) => product.id === productId && product.shopId === shopId);
    if (match) setSelectedProduct(match);
  }, [products, shopId, searchParams]);

  const closeProduct = () => {
    setSelectedProduct(null);
    if (searchParams.get('product')) {
      const next = new URLSearchParams(searchParams);
      next.delete('product');
      setSearchParams(next, { replace: true });
    }
  };

  const rating = averageRating(reviews);
  const isSaved = favoriteIds.has(shopId);

  const handleAdd = (product, quantity = 1) => {
    if (shop.status !== 'open') {
      setNotice('This shop is closed right now — order when they open.');
      return;
    }
    const replaced = addItem(product, quantity);
    setNotice(
      replaced
        ? `Cart cleared — ${product.shopName} order started. One vendor per order.`
        : `${quantity > 1 ? `${quantity} × ` : ''}${product.name} added to cart.`
    );
  };

  const handleTrade = (product) => {
    const whatsapp = shop?.whatsapp;
    if (!whatsapp) {
      setNotice('This vendor has not added a WhatsApp number yet.');
      return;
    }
    const message = `Hi ${shop.name}, I'd like to trade for ${product.name} on BarterBite.`;
    const link = whatsappLink(whatsapp, message);
    if (link) window.open(link, '_blank', 'noopener');
  };

  const handleToggleSave = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }
    try {
      const saved = await toggleFavorite(shop);
      setNotice(saved ? `${shop.name} saved.` : `${shop.name} removed from saved vendors.`);
    } catch (saveError) {
      setNotice(saveError.message ?? 'Could not update saved vendors.');
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: shop.name, text: `${shop.name} on BarterBite`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNotice('Shop link copied — send it to a friend.');
    } catch {
      setNotice('Could not share the link from this browser.');
    }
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
          onClick={() => navigate('/')}
          className="mt-4 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to feed
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-5">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-3 text-sm font-semibold text-gray-600 hover:text-gray-900"
      >
        ← Back to feed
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

          <div className="absolute right-3 top-3 flex gap-2">
            <button
              type="button"
              onClick={handleToggleSave}
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Remove from saved vendors' : 'Save this vendor'}
              className={`grid h-9 w-9 place-items-center rounded-full text-sm shadow-sm ring-1 ${
                isSaved ? 'bg-white text-brand-600 ring-brand-200' : 'bg-white/90 text-gray-500 ring-white/60'
              }`}
            >
              {isSaved ? '❤️' : '🤍'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share this shop"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-sm text-gray-600 shadow-sm ring-1 ring-white/60"
            >
              🔗
            </button>
          </div>
        </div>

        <div className="space-y-2 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold text-gray-900">{shop.name}</h1>
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
              📍 {shop.universityName}
            </span>
            {reviews.length > 0 ? (
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                {ratingStars(rating)} {rating.toFixed(1)} · {reviews.length}
              </span>
            ) : (
              <span className="rounded-full bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-gray-500">
                New vendor · no reviews yet
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600">{shop.description || 'Student vendor on campus.'}</p>

          <div className="flex flex-wrap gap-2 pt-1 text-xs text-gray-600">
            <span className="rounded-full bg-gray-50 px-2.5 py-1 ring-1 ring-gray-200">
              🛵 {Number(shop.deliveryFee) > 0 ? `Delivery ₦${Number(shop.deliveryFee).toLocaleString()}` : 'Pickup only'}
            </span>
            <span className="rounded-full bg-gray-50 px-2.5 py-1 ring-1 ring-gray-200">
              ⏱ {prepTimeLabel(shop.prepTime)}
            </span>
            {(shop.pickupPoints ?? []).slice(0, 3).map((point) => (
              <span key={point} className="rounded-full bg-gray-50 px-2.5 py-1 ring-1 ring-gray-200">
                📌 {point}
              </span>
            ))}
            {shop.whatsapp && (
              <a
                href={whatsappLink(shop.whatsapp, `Hi ${shop.name}, I found you on BarterBite.`)}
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

      <ErrorBanner message={productsError ?? reviewsError} />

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
              <ProductCard
                key={product.id}
                product={product}
                onAdd={handleAdd}
                onTrade={handleTrade}
                onOpen={setSelectedProduct}
                orderingDisabled={shop.status !== 'open'}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-gray-900">Student reviews</h2>
          {reviews.length > 0 && (
            <span className="text-xs text-gray-500">
              {rating.toFixed(1)} average from {reviews.length} order{reviews.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white/60 px-6 py-8 text-center text-sm text-gray-500">
            No reviews yet. Buyers can rate a vendor after an order is completed.
          </div>
        ) : (
          <ul className="space-y-2">
            {reviews.slice(0, 6).map((review) => (
              <li key={review.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-card">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-900">
                    {review.buyerName || 'Student buyer'}
                  </span>
                  <span className="text-xs text-amber-500">{ratingStars(review.rating)}</span>
                </div>
                {review.comment && <p className="mt-1 text-sm text-gray-600">{review.comment}</p>}
                <p className="mt-1 text-[11px] text-gray-400">
                  {review.createdAt?.toDate
                    ? review.createdAt.toDate().toLocaleDateString('en-NG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Recently'}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ProductSheet
        product={selectedProduct}
        orderingDisabled={shop.status !== 'open'}
        onClose={closeProduct}
        onAdd={handleAdd}
        onTrade={handleTrade}
        onOpenShop={(id) => {
          setSelectedProduct(null);
          navigate(`/shop/${id}`);
        }}
      />
    </main>
  );
};

export default Shop;
