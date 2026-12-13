// Seller insights computed from the orders already streamed to the dashboard.
const toDate = (value) => {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const summarizeOrders = (orders = [], now = new Date()) => {
  const productTotals = new Map();
  let todayOrders = 0;
  let todayValue = 0;
  let pending = 0;
  let completed = 0;

  orders.forEach((order) => {
    if (order.status === 'cancelled') return;

    const isTrade = order.kind === 'trade';
    const created = toDate(order.createdAt);
    if (!isTrade && created && created.toDateString() === now.toDateString()) {
      todayOrders += 1;
      todayValue += Number(order.total) || 0;
    }

    if (order.status === 'placed' || order.status === 'accepted') pending += 1;
    if (!isTrade && order.status === 'completed') completed += 1;

    if (isTrade) return;

    (order.items ?? []).forEach((item) => {
      productTotals.set(item.name, (productTotals.get(item.name) ?? 0) + (Number(item.qty) || 0));
    });
  });

  const topProducts = [...productTotals.entries()]
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 3);

  return { todayOrders, todayValue, pending, completed, topProducts };
};
