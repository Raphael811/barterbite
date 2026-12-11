// Product categories for campus vendors. `label` is used directly (English).
export const productCategories = [
  { id: 'food', label: 'Food', emoji: '🍛' },
  { id: 'drinks', label: 'Drinks', emoji: '🥤' },
  { id: 'snacks', label: 'Snacks', emoji: '🍿' },
  { id: 'groceries', label: 'Groceries', emoji: '🛒' },
  { id: 'stationery', label: 'Stationery', emoji: '📚' },
  { id: 'fashion', label: 'Fashion', emoji: '👕' },
  { id: 'electronics', label: 'Electronics', emoji: '🔌' },
  { id: 'beauty', label: 'Beauty', emoji: '💄' },
  { id: 'services', label: 'Services', emoji: '🧰' },
  { id: 'other', label: 'Other', emoji: '📦' },
];

export const getCategory = (id) => productCategories.find((category) => category.id === id);
export const categoryEmoji = (id) => getCategory(id)?.emoji ?? '📦';
export const categoryLabel = (id) => getCategory(id)?.label ?? 'Other';
