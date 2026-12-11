// Category catalogue. `labelKey` maps to a key in data/translations.js.
export const categories = [
  { id: 'produce', labelKey: 'freshProduce', emoji: '🥬' },
  { id: 'bakery', labelKey: 'bakedGoods', emoji: '🍞' },
  { id: 'pantry', labelKey: 'pantryItems', emoji: '🫙' },
  { id: 'meals', labelKey: 'homeMeals', emoji: '🍲' },
  { id: 'staples', labelKey: 'nigerianStaples', emoji: '🌾' },
  { id: 'soups', labelKey: 'soupsStews', emoji: '🍛' },
  { id: 'traditional', labelKey: 'traditionalDishes', emoji: '🍽️' },
  { id: 'street', labelKey: 'streetFoods', emoji: '🌯' },
  { id: 'other', labelKey: 'other', emoji: '📦' },
];

export const getCategory = (id) => categories.find((category) => category.id === id);

export const categoryEmoji = (id) => getCategory(id)?.emoji ?? '📦';
