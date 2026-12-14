// Helpers for the per-order chat. Messages live in
// `orders/{orderId}/messages/{messageId}` and never expose phone numbers.

const toDate = (value) => {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000);
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const chatTimeLabel = (value, now = new Date()) => {
  const date = toDate(value);
  if (!date) return '';
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
};

export const senderRole = (order, uid) => {
  if (!order || !uid) return null;
  if (order.buyerId === uid) return 'buyer';
  if (order.shopOwnerId === uid) return 'vendor';
  return null;
};

export const otherPartyName = (order, role) => {
  if (!order) return 'Order chat';
  return role === 'vendor' ? order.buyerName : order.shopName;
};

export const chatPreview = (messages = [], length = 48) => {
  const last = messages[messages.length - 1];
  if (!last) return 'No messages yet';
  const text = String(last.body ?? '');
  return text.length > length ? `${text.slice(0, Math.max(0, length - 3))}...` : text;
};
