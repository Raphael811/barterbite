import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { friendlyError } from '../utils/firebaseErrors';

export const PRODUCTS_COLLECTION = 'products';

export const useProducts = (universityId) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(Boolean(universityId));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!universityId) {
      setProducts([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const productsQuery = query(
      collection(db, PRODUCTS_COLLECTION),
      where('universityId', '==', universityId)
    );

    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        const rows = snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
        rows.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
        setProducts(rows);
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

  const createProduct = useCallback(async (draft, shop, user) => {
    if (!user) throw new Error('Sign in before adding products.');
    if (!shop) throw new Error('Open a shop before adding products.');

    const created = await addDoc(collection(db, PRODUCTS_COLLECTION), {
      shopId: shop.id,
      shopName: shop.name,
      shopWhatsapp: shop.whatsapp || null,
      shopOwnerId: user.uid,
      universityId: shop.universityId,
      name: draft.name.trim(),
      description: draft.description.trim(),
      price: Number(draft.price) || 0,
      kind: draft.kind,
      category: draft.category,
      imageUrl: draft.imageUrl || null,
      available: true,
      createdAt: serverTimestamp(),
    });
    return created.id;
  }, []);

  const removeProduct = useCallback(async (productId) => {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId));
  }, []);

  const setProductAvailability = useCallback(async (productId, available) => {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, productId), { available });
  }, []);

  return { products, loading, error, createProduct, removeProduct, setProductAvailability };
};
