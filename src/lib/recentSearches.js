// Recent searches live in localStorage so the feed can offer quick re-runs
// without any account or server round-trip.
const KEY = 'barterbite:recent-searches';
const LIMIT = 5;

export const readRecentSearches = () => {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry) => typeof entry === 'string' && entry.trim()).slice(0, LIMIT);
  } catch {
    return [];
  }
};

const persist = (list) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Search still works without storage.
  }
};

export const rememberSearch = (term) => {
  const value = String(term ?? '').trim();
  if (!value) return readRecentSearches();

  const next = [
    value,
    ...readRecentSearches().filter((entry) => entry.toLowerCase() !== value.toLowerCase()),
  ].slice(0, LIMIT);
  persist(next);
  return next;
};

export const clearRecentSearches = () => {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
  return [];
};
