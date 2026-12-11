import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { friendlyError } from '../utils/firebaseErrors';

export const SHOPS_COLLECTION = 'shops';

export const useShops = (universityId) => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(Boolean(universityId));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!universityId) {
      setShops([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const shopsQuery = query(collection(db, SHOPS_COLLECTION), where('universityId', '==', universityId));

    const unsubscribe = onSnapshot(
      shopsQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
        rows.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
        setShops(rows);
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        setError(friendlyError(snapshotError));
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [universityId]);

  const createShop = useCallback(async (draft, user) => {
    if (!user) throw new Error('Sign in before opening a shop.');
    const created = await addDoc(collection(db, SHOPS_COLLECTION), {
      ownerId: user.uid,
      ownerName: user.displayName || 'Student vendor',
      name: draft.name.trim(),
      description: draft.description.trim(),
      universityId: draft.universityId,
      universityName: draft.universityName,
      pickupPoints: draft.pickupPoints,
      deliveryFee: Number(draft.deliveryFee) || 0,
      whatsapp: draft.whatsapp || null,
      imageUrl: draft.imageUrl || null,
      status: 'open',
      createdAt: serverTimestamp(),
    });
    return created.id;
  }, []);

  const updateShop = useCallback(async (shopId, patch) => {
    await updateDoc(doc(db, SHOPS_COLLECTION, shopId), patch);
  }, []);

  return { shops, loading, error, createShop, updateShop };
};

// The current user's own shop, independent of which campus is selected in the navbar.
export const useMyShop = (user) => {
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(Boolean(user?.uid));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setShop(null);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const ownerQuery = query(collection(db, SHOPS_COLLECTION), where('ownerId', '==', user.uid));

    const unsubscribe = onSnapshot(
      ownerQuery,
      (snapshot) => {
        const first = snapshot.docs[0];
        setShop(first ? { id: first.id, ...first.data() } : null);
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

  return { shop, loading, error };
};
