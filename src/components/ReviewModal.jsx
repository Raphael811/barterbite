import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { submitReview } from '../hooks/useReviews';
import ErrorBanner from './ErrorBanner';

const ReviewModal = ({ order, open, onClose, onSubmitted }) => {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setRating(5);
      setComment('');
      setError(null);
    }
  }, [open, order?.id]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !order) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await submitReview({ order, user, rating, comment });
      onSubmitted?.(order.id);
      onClose();
    } catch (submitError) {
      setError(submitError.message ?? 'Could not save your review.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-900/50 sm:items-center">
      <button type="button" aria-label="Close review" className="absolute inset-0 cursor-default" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Rate your order"
        className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl"
      >
        <div className="mb-3 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">How was {order.shopName}?</h2>
            <p className="text-xs text-gray-500">Your rating helps other students on campus.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100">
            ✕
          </button>
        </div>

        <ErrorBanner message={error} onDismiss={() => setError(null)} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex justify-center gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} star${value > 1 ? 's' : ''}`}
                onClick={() => setRating(value)}
                className={`text-3xl transition ${value <= rating ? 'text-amber-400' : 'text-gray-200'} hover:scale-110`}
              >
                ★
              </button>
            ))}
          </div>
          <p className="text-center text-xs font-semibold text-gray-500">
            {['Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating - 1]}
          </p>

          <div>
            <label htmlFor="review-comment" className="mb-1 block text-sm font-medium text-gray-700">
              Comment (optional)
            </label>
            <textarea
              id="review-comment"
              rows={3}
              maxLength={240}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Was the food hot? Was pickup smooth?"
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
          >
            {busy ? 'Saving...' : 'Submit review'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;
