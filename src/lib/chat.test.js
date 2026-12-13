import { chatPreview, chatTimeLabel, otherPartyName, senderRole } from './chat';

const now = new Date('2026-12-13T14:32:00');

describe('chatTimeLabel', () => {
  it('shows a time for today and a date for older messages', () => {
    expect(chatTimeLabel(new Date('2026-12-13T09:05:00'), now)).toMatch(/^\d{2}:\d{2}$/);
    expect(chatTimeLabel(new Date('2026-12-11T09:05:00'), now)).toContain('Dec');
  });

  it('handles Firestore timestamps and bad values', () => {
    const date = new Date('2026-12-13T10:15:00');
    expect(chatTimeLabel({ toDate: () => date }, now)).toMatch(/^\d{2}:\d{2}$/);
    expect(chatTimeLabel(null, now)).toBe('');
    expect(chatTimeLabel('not a date', now)).toBe('');
  });
});

describe('chat participants', () => {
  const order = { buyerId: 'buyer-1', shopOwnerId: 'seller-1', buyerName: 'Ada', shopName: "Tola's Kitchen" };

  it('identifies which side of the order a user is on', () => {
    expect(senderRole(order, 'buyer-1')).toBe('buyer');
    expect(senderRole(order, 'seller-1')).toBe('vendor');
    expect(senderRole(order, 'stranger')).toBeNull();
    expect(senderRole(null, 'buyer-1')).toBeNull();
  });

  it('names the other party for the chat header', () => {
    expect(otherPartyName(order, 'buyer')).toBe("Tola's Kitchen");
    expect(otherPartyName(order, 'vendor')).toBe('Ada');
    expect(otherPartyName(null, 'buyer')).toBe('Order chat');
  });
});

describe('chatPreview', () => {
  it('returns the last message, truncated', () => {
    expect(chatPreview([])).toBe('No messages yet');
    expect(chatPreview([{ body: 'Is the jollof still warm?' }])).toBe('Is the jollof still warm?');
    expect(chatPreview([{ body: 'a'.repeat(80) }], 10)).toBe('aaaaaaaaa…');
  });
});
