import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { friendlyError } from '../utils/firebaseErrors';

export const ORDERS_COLLECTION = 'orders';
// Buyer contact details live apart from the order so the seller can never read
// them: only the buyer (and the platform) can open this document.
export const PRIVATE_CONTACT_DOC = 'contact';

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
  // `contact` holds the buyer's phone/email and is written to a private
  // subcollection in the same batch, so it never appears on the seller-visible
  // order document.
  const createOrder = useCallback(async (draft, contact = null) => {
    const orderRef = doc(collection(db, ORDERS_COLLECTION));

    try {
      const batch = writeBatch(db);
      batch.set(orderRef, {
        ...draft,
        status: 'placed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (contact && Object.values(contact).some(Boolean)) {
        batch.set(doc(db, ORDERS_COLLECTION, orderRef.id, 'private', PRIVATE_CONTACT_DOC), {
          buyerId: draft.buyerId,
          phone: contact.phone || null,
          email: contact.email || null,
          createdAt: serverTimestamp(),
        });
      }

      await batch.commit();
      return orderRef.id;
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

  // Reads the private contact doc on demand. Firestore rules only allow this
  // for the buyer, or for the shop owner once a delivery order is accepted.
  const getBuyerContact = useCallback(async (orderId) => {
    try {
      const snapshot = await getDoc(
        doc(db, ORDERS_COLLECTION, orderId, 'private', PRIVATE_CONTACT_DOC)
      );
      return snapshot.exists() ? snapshot.data() : null;
    } catch (error) {
      throw new Error(friendlyError(error, 'Could not load the buyer number.'));
    }
  }, []);

  return { createOrder, updateOrderStatus, markPaid, getBuyerContact };
};
