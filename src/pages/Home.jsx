import React, { useMemo, useState } from 'react';
import CreateListing from '../components/CreateListing';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import ListingCard from '../components/ListingCard';
import SearchBar from '../components/SearchBar';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../hooks/useAuth';
import { useListings } from '../hooks/useListings';

const emptyFilters = { text: '', category: '', type: '', state: '' };

const Home = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { listings, loading, error, createListing, setListingStatus, removeListing, registerInterest } =
    useListings();
  const [filters, setFilters] = useState(emptyFilters);

  const visibleListings = useMemo(() => {
    const text = filters.text.trim().toLowerCase();

    return listings.filter((listing) => {
      if (filters.category && listing.category !== filters.category) return false;
      if (filters.type && listing.type !== filters.type) return false;
      if (filters.state && listing.state !== filters.state) return false;
      if (!text) return true;

      return [listing.title, listing.description, listing.city, listing.state, listing.ownerName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(text);
    });
  }, [listings, filters]);

  const hasFilters = Boolean(filters.text || filters.category || filters.type || filters.state);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-lime-500 px-6 py-10 text-white shadow-lg sm:px-10">
        <div className="relative max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-50/90">
            {t('appName')} · Nigeria
          </p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">{t('marketFeed')}</h1>
          <p className="mt-3 text-emerald-50">{t('tradeDescription')}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#list-item"
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-700 shadow hover:bg-emerald-50"
            >
              + {t('listItem')}
            </a>
            <span className="rounded-xl bg-emerald-700/40 px-4 py-2.5 text-sm font-medium">
              {listings.length} {listings.length === 1 ? 'listing' : 'listings'} live
            </span>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-10 text-[10rem] opacity-20" aria-hidden="true">
          🍲
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <SearchBar filters={filters} onChange={setFilters} resultCount={visibleListings.length} />

          {error && (
            <div className="mt-4">
              <ErrorBanner message={error} />
            </div>
          )}

          {loading ? (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse rounded-2xl border border-gray-200 bg-white/70"
                />
              ))}
            </div>
          ) : visibleListings.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title={hasFilters ? t('noItemsYet') : t('noItemsYet')}
                body={
                  hasFilters
                    ? 'No listings match these filters. Try clearing them.'
                    : 'Be the first to list something — it takes under a minute.'
                }
                action={
                  hasFilters ? (
                    <button
                      type="button"
                      onClick={() => setFilters(emptyFilters)}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      {t('clearFilters')}
                    </button>
                  ) : (
                    <a
                      href="#list-item"
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      {t('listItem')}
                    </a>
                  )
                }
              />
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  currentUser={user}
                  onStatusChange={setListingStatus}
                  onDelete={removeListing}
                  onInterest={registerInterest}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <CreateListing onCreate={createListing} />
        </aside>
      </div>
    </main>
  );
};

export default Home;
