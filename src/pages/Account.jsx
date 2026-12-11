import React from 'react';
import { useCampus } from '../contexts/CampusContext';
import { useAuth } from '../hooks/useAuth';

const Account = ({ onOpenAuth, onNavigate }) => {
  const { user, signOutUser } = useAuth();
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
                {user.isAnonymous ? 'Guest session — sign out to create a permanent account' : user.email}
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

      <section className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
        <label htmlFor="account-campus" className="mb-1 block text-sm font-semibold text-gray-900">
          Your campus
        </label>
        <p className="mb-2 text-xs text-gray-500">
          {university ? `${university.name} · ${university.city}, ${university.state}` : 'No campus selected yet'}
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

      <section className="mt-4 divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-card">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'orders' })}
          className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-gray-800 hover:bg-gray-50"
        >
          🧾 My orders <span className="text-gray-400">→</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate({ name: 'seller' })}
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

      <p className="mt-6 text-center text-xs text-gray-400">
        BarterBite · built for Nigerian campuses
      </p>
    </main>
  );
};

export default Account;
