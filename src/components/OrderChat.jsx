import React, { useEffect, useRef, useState } from 'react';
import ErrorBanner from './ErrorBanner';
import { MAX_MESSAGE_LENGTH, useOrderMessages } from '../hooks/useOrderMessages';
import { chatTimeLabel, otherPartyName } from '../lib/chat';

const demoThread = (order, role) => {
  const buyer = role === 'buyer';
  const now = Date.now();
  return [
    {
      id: 'demo-1',
      senderRole: role,
      body: buyer
        ? `Hi ${order.shopName}, is this still available?`
        : `Hi ${order.buyerName}, thanks for the order. How can I help?`,
      createdAt: now - 12 * 60 * 1000,
    },
    {
      id: 'demo-2',
      senderRole: buyer ? 'vendor' : 'buyer',
      body: buyer
        ? 'Yes, fresh batch ready. Pickup at Moremi Hall works?'
        : 'Yes please, around 2pm works for me.',
      createdAt: now - 8 * 60 * 1000,
    },
    {
      id: 'demo-3',
      senderRole: role,
      body: buyer ? "Perfect, I'll be there by 2." : 'Great, see you then.',
      createdAt: now - 3 * 60 * 1000,
    },
  ];
};

// Per-order chat between a buyer and the shop owner. Phone numbers are never
// shown, so every conversation stays on BarterBite.
const OrderChat = ({ order, user, role = 'buyer', open = false, onClose, demo = false, embedded = false }) => {
  const { messages, loading, error: streamError, sendMessage } = useOrderMessages(
    order?.id,
    Boolean(order) && !demo
  );
  const [demoMessages, setDemoMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (!demo || !order) return;
    setDemoMessages(demoThread(order, role));
    setDraft('');
    setError(null);
  }, [demo, order?.id, role]);

  useEffect(() => {
    if (!open && !embedded) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, embedded, onClose]);

  const shown = demo ? demoMessages : messages;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [shown.length, open, embedded]);

  if (!open && !embedded) return null;
  if (!order) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;

    if (demo) {
      setDemoMessages((current) => [
        ...current,
        { id: `demo-${Date.now()}`, senderRole: role, body: text, createdAt: new Date() },
      ]);
      setDraft('');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await sendMessage(order, user, text);
      setDraft('');
    } catch (sendError) {
      setError(sendError.message ?? 'Could not send the message.');
    } finally {
      setBusy(false);
    }
  };

  const panel = (
    <div className="flex h-[32rem] max-h-[85vh] w-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">
      <header className="flex items-start justify-between gap-2 border-b border-gray-100 px-4 py-3">
        <div>
          <p className="text-sm font-bold text-gray-900">{otherPartyName(order, role)}</p>
          <p className="text-[11px] text-gray-500">Order chat, stays on BarterBite</p>
        </div>
        {!embedded && (
          <button type="button" onClick={onClose} className="rounded-md px-2 py-1 text-gray-500 hover:bg-gray-100">
            ✕
          </button>
        )}
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto bg-gray-50 px-3 py-3">
        {loading ? (
          <div className="space-y-2">
            <div className="h-8 w-2/3 animate-pulse rounded-2xl bg-white" />
            <div className="ml-auto h-8 w-1/2 animate-pulse rounded-2xl bg-white" />
          </div>
        ) : shown.length === 0 ? (
          <div className="grid h-full place-items-center px-6 text-center">
            <div>
              <p className="text-2xl" aria-hidden="true">
                👋
              </p>
              <p className="mt-2 text-sm font-semibold text-gray-800">No messages yet</p>
              <p className="mt-1 text-xs text-gray-500">
                Say hello about this order. Phone numbers stay private.
              </p>
            </div>
          </div>
        ) : (
          shown.map((message) => {
            const mine = demo
              ? message.senderRole === role
              : message.senderId === user?.uid;
            return (
              <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                    mine ? 'rounded-br-md bg-brand-500 text-white' : 'rounded-bl-md bg-white text-gray-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{message.body}</p>
                  <p className={`mt-1 text-right text-[10px] ${mine ? 'text-white/70' : 'text-gray-400'}`}>
                    {chatTimeLabel(message.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-gray-100 p-3">
        <ErrorBanner message={error ?? streamError} onDismiss={error ? () => setError(null) : undefined} />
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <label htmlFor={`chat-input-${order.id}`} className="sr-only">
            Message
          </label>
          <input
            id={`chat-input-${order.id}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value.slice(0, MAX_MESSAGE_LENGTH))}
            placeholder="Write a message..."
            autoComplete="off"
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !draft.trim()}
            className="shrink-0 rounded-xl bg-gray-900 px-4 py-2 text-sm font-bold text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {busy ? '...' : 'Send'}
          </button>
        </form>
        <p className="mt-1 flex items-center justify-between text-[10px] text-gray-400">
          <span>{demo ? 'Preview only. Nothing is sent.' : 'Only you and this vendor can read this chat.'}</span>
          <span>{draft.length}/{MAX_MESSAGE_LENGTH}</span>
        </p>
      </div>
    </div>
  );

  if (embedded) return panel;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-3 sm:p-4">
      <button type="button" aria-label="Close order chat" className="absolute inset-0 cursor-default" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md">{panel}</div>
    </div>
  );
};

export default OrderChat;
