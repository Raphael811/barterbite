import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { friendlyError } from '../utils/firebaseErrors';

export const FAVORITES_COLLECTION = 'favorites';

export const favoriteId = (userId, shopId) => `${userId}_${shopId}`;

// Saved vendors for the signed-in user. Doc ids are deterministic so a heart
// can be toggled without a second read.
export const useFavorites = (user) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(Boolean(user?.uid));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setFavorites([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const favoritesQuery = query(
      collection(db, FAVORITES_COLLECTION),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      favoritesQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
        rows.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
        setFavorites(rows);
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

  const favoriteIds = useMemo(() => new Set(favorites.map((entry) => entry.shopId)), [favorites]);

  const toggleFavorite = useCallback(
    async (shop) => {
      if (!user?.uid) throw new Error('Sign in to save vendors.');

      const id = favoriteId(user.uid, shop.id);
      if (favoriteIds.has(shop.id)) {
        await deleteDoc(doc(db, FAVORITES_COLLECTION, id));
        return false;
      }

      await setDoc(doc(db, FAVORITES_COLLECTION, id), {
        userId: user.uid,
        shopId: shop.id,
        shopName: shop.name,
        shopImageUrl: shop.imageUrl || null,
        universityId: shop.universityId,
        createdAt: serverTimestamp(),
      });
      return true;
    },
    [user?.uid, favoriteIds]
  );

  return { favorites, favoriteIds, loading, error, toggleFavorite };
};
