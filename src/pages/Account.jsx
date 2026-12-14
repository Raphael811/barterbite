import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCampus } from '../contexts/CampusContext';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import SaveOrdersPrompt from '../components/SaveOrdersPrompt';

const Account = ({ onOpenAuth }) => {
  const navigate = useNavigate();
  const { user, signOutUser } = useAuth();
  const { favorites, loading: favoritesLoading, error: favoritesError } = useFavorites(user);
  const { universityId, university, universities, setUniversityId } = useCampus();

  return (
    <main className="mx-auto max-w-2xl px-4 pb-10 pt-6">
      <h1 className="text-2xl font-extrabold text-gray-900">Account</h1>

      <section className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
        {user ? (
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-lg font-bold text-brand-700">
              {(user.displayName || user.email || 'G')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-gray-900">
                {user.displayName || (user.isAnonymous ? 'Guest shopper' : user.email)}
              </p>
              <p className="truncate text-xs text-gray-500">
                {user.isAnonymous
                  ? 'Guest session. Save it to keep your orders and chats on a new phone.'
                  : user.email}
              </p>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-gray-900">You are browsing as a visitor</p>
            <p className="mt-1 text-xs text-gray-500">Sign in to order, track deliveries and keep your history.</p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="mt-3 rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600"
            >
              Sign in or create account
            </button>
          </div>
        )}
      </section>

      {user?.isAnonymous && <SaveOrdersPrompt />}

      <section className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
        <label htmlFor="account-campus" className="mb-1 block text-sm font-semibold text-gray-900">
          Your campus
        </label>
        <p className="mb-2 text-xs text-gray-500">
          {university ? `${university.name}, ${university.state} State` : 'No campus selected yet'}
        </p>
        <select
          id="account-campus"
          value={universityId}
          onChange={(event) => setUniversityId(event.target.value)}
          className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        >
          <option value="">Select university</option>
          {universities.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </section>

      {user && (
        <section className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Saved vendors</h2>
            <span className="text-xs text-gray-500">{favorites.length}</span>
          </div>

          {favoritesError ? (
            <p className="mt-2 text-xs text-red-600">{favoritesError}</p>
          ) : favoritesLoading ? (
            <div className="mt-3 h-12 animate-pulse rounded-xl bg-gray-100" />
          ) : favorites.length === 0 ? (
            <p className="mt-2 text-xs text-gray-500">
              Tap the heart on a vendor in the feed and it will show up here.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-gray-100">
              {favorites.map((favorite) => (
                <li key={favorite.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/shop/${favorite.shopId}`)}
                    className="flex w-full items-center gap-2 py-2.5 text-left"
                  >
                    <div className="h-9 w-9 overflow-hidden rounded-lg bg-gray-100">
                      {favorite.shopImageUrl ? (
                        <img
                          src={favorite.shopImageUrl}
                          alt={favorite.shopName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-sm" aria-hidden="true">
                          🏪
                        </div>
                      )}
                    </div>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-800">
                      {favorite.shopName}
                    </span>
                    <span className="text-gray-300">→</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="mt-4 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-card">
        <button
          type="button"
          onClick={() => navigate('/orders')}
          className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-gray-800 hover:bg-gray-50"
        >
          🧾 My orders <span className="text-gray-400">→</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/sell')}
          className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-gray-800 hover:bg-gray-50"
        >
          🏪 Seller dashboard <span className="text-gray-400">→</span>
        </button>
        {user && (
          <button
            type="button"
            onClick={signOutUser}
            className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
          >
            Sign out <span className="text-red-300">→</span>
          </button>
        )}
      </section>

      <p className="mt-6 text-center text-xs text-gray-400">BarterBite, built for Nigerian campuses</p>
    </main>
  );
};

export default Account;
