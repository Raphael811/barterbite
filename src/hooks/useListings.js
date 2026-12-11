import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { friendlyError } from '../utils/firebaseErrors';

export const LISTINGS_COLLECTION = 'listings';

export const useListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const listingsQuery = query(collection(db, LISTINGS_COLLECTION), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      listingsQuery,
      (snapshot) => {
        setListings(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })));
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        setError(friendlyError(snapshotError));
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const createListing = useCallback(async (draft, user) => {
    if (!user) throw new Error('Sign in or continue as a guest before listing an item.');

    const payload = {
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      type: draft.type,
      price: draft.type === 'sale' ? Number(draft.price) || 0 : 0,
      state: draft.state,
      city: draft.city,
      imageUrl: draft.imageUrl || null,
      ownerId: user.uid,
      ownerName: user.displayName || 'Guest trader',
      status: 'available',
      interestCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const created = await addDoc(collection(db, LISTINGS_COLLECTION), payload);
    return created.id;
  }, []);

  const setListingStatus = useCallback(async (listingId, status) => {
    await updateDoc(doc(db, LISTINGS_COLLECTION, listingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  }, []);

  const removeListing = useCallback(async (listingId) => {
    await deleteDoc(doc(db, LISTINGS_COLLECTION, listingId));
  }, []);

  const registerInterest = useCallback(async (listingId) => {
    await updateDoc(doc(db, LISTINGS_COLLECTION, listingId), { interestCount: increment(1) });
  }, []);

  return {
    listings,
    loading,
    error,
    createListing,
    setListingStatus,
    removeListing,
    registerInterest,
  };
};
