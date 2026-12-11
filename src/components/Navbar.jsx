import React from 'react';
import { useCampus } from '../contexts/CampusContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../hooks/useAuth';

const Navbar = ({ onOpenCart, onOpenAuth, onNavigate }) => {
  const { university, universityId, universities, setUniversityId } = useCampus();
  const { count } = useCart();
  const { user, signOutUser } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'feed' })}
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-brand-600"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-500 text-white" aria-hidden="true">
            🍲
          </span>
          BarterBite
        </button>

        <label className="ml-1 hidden items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 sm:flex">
          <span aria-hidden="true">📍</span>
          <select
            aria-label="Campus"
            value={universityId}
            onChange={(event) => setUniversityId(event.target.value)}
            className="max-w-[10rem] bg-transparent text-xs font-semibold text-gray-800 focus:outline-none"
          >
            <option value="">Choose campus</option>
            {universities.map((option) => (
              <option key={option.id} value={option.id}>
                {option.short} — {option.city}
              </option>
            ))}
          </select>
        </label>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate({ name: 'seller' })}
            className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 sm:block"
          >
            Sell on campus
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            aria-label={`Cart, ${count} items`}
          >
            🛒
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => onNavigate({ name: 'account' })}
              className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700"
              aria-label="Account"
            >
              {(user.displayName || user.email || 'G')[0].toUpperCase()}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Sign in
            </button>
          )}
        </div>
      </div>

      {university && (
        <div className="border-t border-gray-100 bg-gray-50/70">
          <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-1.5 text-xs text-gray-500">
            <span>
              Browsing <span className="font-semibold text-gray-700">{university.name}</span> students
            </span>
            {user?.displayName && <span className="ml-auto hidden sm:inline">Signed in as {user.displayName}</span>}
            {user && (
              <button type="button" onClick={signOutUser} className="ml-auto text-gray-500 hover:text-gray-800 sm:ml-3">
                Sign out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
