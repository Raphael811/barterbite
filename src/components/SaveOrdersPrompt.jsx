import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { validateSaveAccount } from '../lib/account';

// Optional card shown after checkout. It upgrades the anonymous buyer session
// in place, so the order and its chat stay on the same uid.
const SaveOrdersPrompt = ({ defaultEmail = '' }) => {
  const { user, linkGuestToEmail } = useAuth();
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;
  if (!saved && (!user || !user.isAnonymous)) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = validateSaveAccount({ email, password });
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await linkGuestToEmail(email.trim(), password, user?.displayName ?? '');
      setSaved(true);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  if (saved) {
    return (
      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-left">
        <p className="text-sm font-semibold text-emerald-900">Orders saved</p>
        <p className="mt-1 text-xs text-emerald-800">
          Sign in with {email.trim()} on any phone to see this order and its chat.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50 p-4 text-left">
      <p className="text-sm font-semibold text-gray-900">Keep this order on any phone</p>
      <p className="mt-1 text-xs text-gray-600">
        Add an email and password and this guest order becomes a full account. Same order, same chat.
      </p>
      <form onSubmit={handleSubmit} className="mt-3 space-y-2">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          aria-label="Email for your account"
          className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password, at least 6 characters"
          aria-label="Password for your account"
          className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
        {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {busy ? 'Saving...' : 'Save my orders'}
        </button>
      </form>
      <button
        type="button"
        onClick={() => setHidden(true)}
        className="mt-2 w-full text-xs font-medium text-gray-500 hover:text-gray-700"
      >
        Not now
      </button>
    </div>
  );
};

export default SaveOrdersPrompt;
