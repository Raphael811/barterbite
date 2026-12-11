// Review helpers kept pure so ratings can be tested without Firestore.
export const averageRating = (reviews = []) => {
  if (!reviews.length) return 0;

  const total = reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0);
  return Math.round((total / reviews.length) * 10) / 10;
};

export const ratingStars = (rating) => {
  const filled = Math.round(Number(rating) || 0);
  return Array.from({ length: 5 }, (_, index) => (index < filled ? '★' : '☆')).join('');
};
