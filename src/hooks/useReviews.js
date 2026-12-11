import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { friendlyError } from '../utils/firebaseErrors';

export const REVIEWS_COLLECTION = 'reviews';

const sortNewestFirst = (rows) =>
  rows.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));

// Reviews for a vendor, newest first. Only buyers with a completed order can
// write one; the review doc id is the order id so each order gets one review.
export const useShopReviews = (shopId) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(Boolean(shopId));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!shopId) {
      setReviews([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const reviewsQuery = query(collection(db, REVIEWS_COLLECTION), where('shopId', '==', shopId));

    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        setReviews(sortNewestFirst(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }))));
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        setError(friendlyError(snapshotError));
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [shopId]);

  return { reviews, loading, error };
};

// The signed-in buyer's reviews, keyed by order id, so the orders page knows
// which completed orders still need a rating.
export const useBuyerReviews = (user) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(Boolean(user?.uid));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setReviews([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const reviewsQuery = query(collection(db, REVIEWS_COLLECTION), where('buyerId', '==', user.uid));

    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        setReviews(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })));
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        setError(friendlyError(snapshotError));
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  const reviewByOrderId = useMemo(
    () => Object.fromEntries(reviews.map((review) => [review.orderId, review])),
    [reviews]
  );

  return { reviews, reviewByOrderId, loading, error };
};

export const submitReview = async ({ order, user, rating, comment }) => {
  if (!user?.uid) throw new Error('Sign in to review this order.');
  if (!(Number(rating) >= 1 && Number(rating) <= 5)) throw new Error('Choose a rating from 1 to 5 stars.');

  try {
    await setDoc(doc(db, REVIEWS_COLLECTION, order.id), {
      orderId: order.id,
      shopId: order.shopId,
      shopName: order.shopName,
      shopOwnerId: order.shopOwnerId,
      buyerId: user.uid,
      buyerName: user.displayName || 'Student buyer',
      rating: Number(rating),
      comment: comment.trim(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    throw new Error(friendlyError(error, 'Could not save your review.'));
  }
};
