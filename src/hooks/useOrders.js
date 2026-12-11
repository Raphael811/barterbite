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

export const ORDERS_COLLECTION = 'orders';

const sortNewestFirst = (rows) =>
  rows.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));

const useOrderStream = (field, uid) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(uid));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!uid) {
      setOrders([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const ordersQuery = query(collection(db, ORDERS_COLLECTION), where(field, '==', uid));

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(sortNewestFirst(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }))));
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        setError(friendlyError(snapshotError));
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [field, uid]);

  return { orders, loading, error };
};

export const useBuyerOrders = (user) => useOrderStream('buyerId', user?.uid);

export const useSellerOrders = (user) => useOrderStream('shopOwnerId', user?.uid);

export const useOrders = () => {
  const createOrder = useCallback(async (draft) => {
    try {
      const created = await addDoc(collection(db, ORDERS_COLLECTION), {
        ...draft,
        status: 'placed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return created.id;
    } catch (error) {
      throw new Error(friendlyError(error, 'Could not place the order.'));
    }
  }, []);

  const updateOrderStatus = useCallback(async (orderId, status) => {
    try {
      await updateDoc(doc(db, ORDERS_COLLECTION, orderId), { status, updatedAt: serverTimestamp() });
    } catch (error) {
      throw new Error(friendlyError(error, 'Could not update the order.'));
    }
  }, []);

  const markPaid = useCallback(async (orderId, reference) => {
    try {
      await updateDoc(doc(db, ORDERS_COLLECTION, orderId), {
        paymentStatus: 'paid',
        paymentReference: reference,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      throw new Error(friendlyError(error, 'Payment went through, but the order could not be updated. Contact the seller.'));
    }
  }, []);

  return { createOrder, updateOrderStatus, markPaid };
};
