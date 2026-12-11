import React, { useState } from 'react';
import { categoryEmoji, getCategory } from '../data/categories';
import { useLanguage } from '../contexts/LanguageContext';
import { formatPrice, timeAgo } from '../utils/format';

const statusStyles = {
  sold: 'bg-gray-900/80 text-white',
  traded: 'bg-emerald-700/90 text-white',
};

const ListingCard = ({ listing, currentUser, onStatusChange, onDelete, onInterest }) => {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [interested, setInterested] = useState(false);
  const [actionError, setActionError] = useState(null);

  const isOwner = Boolean(currentUser?.uid) && currentUser.uid === listing.ownerId;
  const price = formatPrice(listing.price);
  const category = getCategory(listing.category);

  const run = async (action) => {
    setBusy(true);
    setActionError(null);
    try {
      await action();
    } catch (error) {
      setActionError(error?.message ?? 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleInterest = () =>
    run(async () => {
      await onInterest(listing.id);
      setInterested(true);
    });

  const handleStatus = (status) => run(() => onStatusChange(listing.id, status));

  const handleDelete = () => {
    if (window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) {
      run(() => onDelete(listing.id));
    }
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-40 bg-gradient-to-br from-emerald-100 via-lime-100 to-amber-100">
        {listing.imageUrl ? (
          <img src={listing.imageUrl} alt={listing.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="grid h-full place-items-center text-5xl" aria-hidden="true">
            {categoryEmoji(listing.category)}
          </div>
        )}

        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
            listing.type === 'sale' ? 'bg-amber-400 text-amber-950' : 'bg-emerald-600 text-white'
          }`}
        >
          {listing.type === 'sale' ? t('forSale') : t('forTrade')}
        </span>

        {listing.status && listing.status !== 'available' && (
          <span
            className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${
              statusStyles[listing.status] ?? 'bg-gray-900/80 text-white'
            }`}
          >
            {t(listing.status)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold leading-snug text-gray-900">{listing.title}</h3>
          <span className="shrink-0 text-sm font-bold text-emerald-700">
            {listing.type === 'sale' && price ? price : t('trade')}
          </span>
        </div>

        {listing.description && (
          <p className="line-clamp-2 text-sm text-gray-600">{listing.description}</p>
        )}

        <div className="mt-auto space-y-2 pt-2 text-xs text-gray-500">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>📍 {[listing.city, listing.state].filter(Boolean).join(', ')}</span>
            <span>
              {category?.emoji} {t(category?.labelKey ?? 'other')}
            </span>
            <span>🕒 {timeAgo(listing.createdAt)}</span>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-2">
            <span className="truncate">👤 {isOwner ? t('you') : listing.ownerName || '—'}</span>
            {listing.interestCount > 0 && (
              <span className="shrink-0">🤝 {listing.interestCount}</span>
            )}
          </div>

          {actionError && <p className="text-red-600">{actionError}</p>}

          {isOwner ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {listing.status === 'available' && (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatus('sold')}
                    className="rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
                  >
                    {t('sold')}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatus('traded')}
                    className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                  >
                    {t('traded')}
                  </button>
                </>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={handleDelete}
                className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
              >
                Delete
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy || interested || listing.status !== 'available'}
              onClick={handleInterest}
              className="mt-1 w-full rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {interested ? '✅ Sent' : t('contactSeller')}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ListingCard;
