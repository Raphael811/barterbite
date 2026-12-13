import { useCallback, useEffect, useState } from 'react';
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { friendlyError } from '../utils/firebaseErrors';

export const MAX_MESSAGE_LENGTH = 500;

const messagesPath = (orderId) => collection(db, 'orders', orderId, 'messages');

// Live messages for one order. Buyers and the shop owner are both allowed to
// read and append; nothing is editable or deletable.
export const useOrderMessages = (orderId, enabled = true) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(Boolean(orderId) && enabled);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!orderId || !enabled) {
      setMessages([]);
      setLoading(false);
      setError(null);
      return undefined;
    }

    setLoading(true);
    const messagesQuery = query(messagesPath(orderId), orderBy('createdAt', 'asc'), limit(200));

    const unsubscribe = onSnapshot(
      messagesQuery,
      (snapshot) => {
        setMessages(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })));
        setLoading(false);
        setError(null);
      },
      (snapshotError) => {
        setError(friendlyError(snapshotError));
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [orderId, enabled]);

  const sendMessage = useCallback(async (order, user, body) => {
    if (!order?.id) throw new Error('This order is not ready for chat yet.');
    if (!user) throw new Error('Sign in to send a message.');
    const text = String(body ?? '').trim();
    if (!text) return;

    const role = order.buyerId === user.uid ? 'buyer' : 'vendor';
    try {
      await addDoc(messagesPath(order.id), {
        senderId: user.uid,
        senderName: role === 'vendor' ? order.shopName : order.buyerName,
        senderRole: role,
        body: text.slice(0, MAX_MESSAGE_LENGTH),
        createdAt: serverTimestamp(),
      });
    } catch (sendError) {
      throw new Error(friendlyError(sendError, 'Could not send the message.'));
    }
  }, []);

  return { messages, loading, error, sendMessage };
};
