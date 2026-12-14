import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BoostPanel from '../components/BoostPanel';
import CartBar from '../components/CartBar';
import DealCard from '../components/DealCard';
import OrderChat from '../components/OrderChat';
import ProductCard from '../components/ProductCard';
import ProductSheet from '../components/ProductSheet';
import ReviewModal from '../components/ReviewModal';
import TradeRequestModal from '../components/TradeRequestModal';
import VendorCard from '../components/VendorCard';
import { productCategories } from '../data/categories';
import { universities } from '../data/universities';
import { isBoosted } from '../lib/boosts';
import { dealShops } from '../lib/deals';
import { prepTimeLabel } from '../lib/eta';
import { averageRating, ratingStars } from '../lib/reviews';

// A sample-data gallery for reviewing the marketplace UI without Firestore.
// Nothing here is saved — it is a design/preview page, not part of the buyer flow.
const unilag = universities[0];
const naira = (value) => `₦${Number(value || 0).toLocaleString()}`;

const shops = [
  {
    id: 'demo-tolas',
    name: "Tola's Kitchen",
    description: 'Smoky jollof, small chops and cold drinks in Akoka.',
    status: 'open',
    deliveryFee: 500,
    prepTime: 20,
    promoCode: 'FRESHER10',
    promoPercent: 10,
    boostUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    boostPlan: '7d',
    pickupPoints: ['Moremi Hall', 'Main Gate'],
    universityId: 'unilag',
    universityName: 'University of Lagos',
  },
  {
    id: 'demo-gadgets',
    name: 'Campus Gadgets',
    description: 'Chargers, cables and repairs while you wait.',
    status: 'open',
    deliveryFee: 0,
    prepTime: 15,
    promoCode: 'GADGET5',
    promoPercent: 5,
    pickupPoints: ['Faculty of Science'],
    universityId: 'unilag',
    universityName: 'University of Lagos',
  },
  {
    id: 'demo-pastries',
    name: 'Puff & Pastry',
    description: 'Fresh pastries every morning — currently closed.',
    status: 'closed',
    deliveryFee: 300,
    prepTime: 30,
    promoCode: null,
    promoPercent: 0,
    pickupPoints: ['Student Union Building'],
    universityId: 'unilag',
    universityName: 'University of Lagos',
  },
];

const products = [
  {
    id: 'demo-jollof',
    name: 'Jollof Rice',
    description: 'Smoky party jollof — pick the portion that fits your appetite.',
    price: 1200,
    variants: [
      { id: 'small', label: 'Small', price: 1200 },
      { id: 'medium', label: 'Medium', price: 1800 },
      { id: 'large', label: 'Large', price: 2400 },
    ],
    kind: 'sale',
    category: 'food',
    shopId: 'demo-tolas',
    shopName: "Tola's Kitchen",
    shopOwnerId: 'demo-owner',
    universityId: 'unilag',
    available: true,
  },
  {
    id: 'demo-chicken',
    name: 'Grilled Chicken',
    description: 'One well-seasoned quarter chicken, grilled to order.',
    price: 1000,
    kind: 'sale',
    category: 'food',
    shopId: 'demo-tolas',
    shopName: "Tola's Kitchen",
    shopOwnerId: 'demo-owner',
    universityId: 'unilag',
    available: true,
  },
  {
    id: 'demo-turkey',
    name: 'Peppered Turkey',
    description: 'A separate turkey portion — add it to any rice order.',
    price: 1500,
    kind: 'sale',
    category: 'food',
    shopId: 'demo-tolas',
    shopName: "Tola's Kitchen",
    shopOwnerId: 'demo-owner',
    universityId: 'unilag',
    available: true,
  },
  {
    id: 'demo-chapman',
    name: 'Chapman (50cl)',
    description: 'Chilled campus classic with cucumber and orange.',
    price: 800,
    kind: 'sale',
    category: 'drinks',
    shopId: 'demo-tolas',
    shopName: "Tola's Kitchen",
    shopOwnerId: 'demo-owner',
    universityId: 'unilag',
    available: true,
  },
  {
    id: 'demo-calculator',
    name: 'Scientific Calculator',
    description: 'Swap for a charger or data bundle. Gently used.',
    price: 0,
    kind: 'trade',
    category: 'stationery',
    shopId: 'demo-gadgets',
    shopName: 'Campus Gadgets',
    shopOwnerId: 'demo-owner-2',
    universityId: 'unilag',
    available: true,
  },
  {
    id: 'demo-puff',
    name: 'Puff-puff (6 pieces)',
    description: 'Sold out for today — back tomorrow morning.',
    price: 700,
    kind: 'sale',
    category: 'snacks',
    shopId: 'demo-pastries',
    shopName: 'Puff & Pastry',
    shopOwnerId: 'demo-owner-3',
    universityId: 'unilag',
    available: false,
  },
];

const order = {
  id: 'demo-order',
  buyerId: 'demo-buyer',
  buyerName: 'Amaka O.',
  shopId: 'demo-tolas',
  shopName: "Tola's Kitchen",
  shopOwnerId: 'demo-owner',
  status: 'accepted',
  paymentStatus: 'unpaid',
  fulfilment: 'delivery',
  address: 'Moremi Hall, Block B, Room 214',
  pickupPoint: null,
  note: 'Extra pepper, please. Call when you reach the gate.',
  prepTime: 20,
  discount: 360,
  promoCode: 'FRESHER10',
  total: 3740,
  items: [
    { productId: 'demo-jollof', variantId: 'medium', variantLabel: 'Medium', name: 'Jollof Rice', price: 1800, qty: 1 },
    { productId: 'demo-chicken', variantId: null, variantLabel: null, name: 'Grilled Chicken', price: 1000, qty: 1 },
    { productId: 'demo-chapman', variantId: null, variantLabel: null, name: 'Chapman (50cl)', price: 800, qty: 1 },
  ],
};

const reviews = [
  { id: 'r1', buyerName: 'Amaka O.', rating: 5, comment: 'Still hot when it arrived. The jollof is unmatched.', createdAtLabel: '10 Dec 2026' },
  { id: 'r2', buyerName: 'David E.', rating: 4, comment: 'Great food, delivery took a little longer than the ETA.', createdAtLabel: '8 Dec 2026' },
];

const Section = ({ title, note, children }) => (
  <section className="mt-8">
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      {note && <p className="text-xs text-gray-500">{note}</p>}
    </div>
    {children}
  </section>
);

const Preview = () => {
  const [category, setCategory] = useState('food');
  const [savedOnly, setSavedOnly] = useState(true);
  const [openOnly, setOpenOnly] = useState(true);
  const [sheetProduct, setSheetProduct] = useState(null);
  const [tradeProduct, setTradeProduct] = useState(null);
  const [reviewOpen, setReviewOpen] = useState(false);

  const rating = averageRating(reviews);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 pt-6">
      <div className="rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-orange-400 px-6 py-8 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/80">Sample data preview</p>
        <h1 className="mt-2 text-3xl font-extrabold">See what's new in BarterBite</h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-50">
          The live app is empty until Firestore rules are published. This page renders the new
          components with sample vendors, products and orders — nothing is saved.
        </p>
        <Link
          to="/"
          className="mt-4 inline-block rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40 hover:bg-white/25"
        >
          ← Back to the live app
        </Link>
      </div>

      <Section title="Feed filters" note="Saved vendors, Open now and recent searches">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              category === '' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200'
            }`}
          >
            All
          </button>
          {productCategories.slice(0, 5).map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setCategory(entry.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                category === entry.id ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 ring-1 ring-gray-200'
              }`}
            >
              {entry.emoji} {entry.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSavedOnly((current) => !current)}
            aria-pressed={savedOnly}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
              savedOnly ? 'bg-brand-500 text-white ring-brand-500' : 'bg-white text-gray-600 ring-gray-200'
            }`}
          >
            ❤️ Saved (1)
          </button>
          <button
            type="button"
            onClick={() => setOpenOnly((current) => !current)}
            aria-pressed={openOnly}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
              openOnly ? 'bg-emerald-600 text-white ring-emerald-600' : 'bg-white text-gray-600 ring-gray-200'
            }`}
          >
            🟢 Open now
          </button>
          <span className="ml-1 text-xs font-semibold text-gray-500">Recent:</span>
          {['jollof', 'charger'].map((term) => (
            <span
              key={term}
              className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-700"
            >
              {term}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Vendor cards" note="Heart saves a vendor · open/closed badge · pickup or delivery fee">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {shops.map((shop, index) => (
            <VendorCard
              key={shop.id}
              shop={shop}
              university={unilag}
              isSaved={index === 0}
              onOpen={() => {}}
              onToggleSave={() => {}}
              boosted={isBoosted(shop)}
            />
          ))}
        </div>
      </Section>

      <Section title="Campus deals" note="Vendors already running a promo code get a deals rail on the feed">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {dealShops(shops.filter((shop) => shop.status === 'open')).map((shop) => (
            <DealCard key={`deal-${shop.id}`} shop={shop} onOpen={() => {}} />
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-500">
          The code shown is the vendor's own and the same one checkout validates — no invented offers.
        </p>
      </Section>

      <Section title="Cart bar" note="The basket stays one tap away while browsing (static sample)">
        <CartBar preview={{ count: 2, subtotal: 3600 }} onOpen={() => {}} />
      </Section>

      <Section title="Sponsored placement (paid ads)" note="Sellers pay to pin their shop above the normal vendor row">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {shops.filter((shop) => isBoosted(shop)).map((shop) => (
            <VendorCard
              key={`sponsored-${shop.id}`}
              shop={shop}
              university={unilag}
              isSaved={false}
              onOpen={() => {}}
              onToggleSave={() => {}}
              boosted
            />
          ))}
        </div>

        <div className="mt-3">
          <BoostPanel shop={shops[0]} user={null} onSave={() => {}} demo />
        </div>
      </Section>

      <Section title="Product cards" note="Portions, sale, trade, sold out and closed-shop states">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={() => {}}
              onTrade={setTradeProduct}
              onOpen={setSheetProduct}
              orderingDisabled={index === 5}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Jollof has Small / Medium / Large portions, while chicken and turkey are their own cards.
          Tap any card to open the real product sheet.
        </p>
      </Section>

      <Section title="Checkout" note="Promo code, prep-time ETA and payment options">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
            <div className="rounded-xl bg-gray-50 p-3">
              <ul className="space-y-1 text-sm">
                {order.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantId ?? 'base'}`}
                    className="flex justify-between gap-2 text-gray-700"
                  >
                    <span className="truncate">
                      {item.qty} × {item.name}
                      {item.variantLabel ? ` · ${item.variantLabel}` : ''}
                    </span>
                    <span className="shrink-0 font-medium">{naira(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 space-y-1 border-t border-gray-200 pt-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{naira(3600)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>
                  <span>{naira(500)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Promo (FRESHER10)</span>
                  <span>−{naira(360)}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900">
                  <span>Total</span>
                  <span>{naira(3740)}</span>
                </div>
              </div>
              <p className="mt-2 text-[11px] font-medium text-brand-700">
                ⏱ {prepTimeLabel(20, 'delivery')}
              </p>
            </div>

            <div className="mt-4">
              <span className="mb-1 block text-sm font-medium text-gray-700">Promo code</span>
              <div className="flex gap-2">
                <input
                  readOnly
                  value="FRESHER10"
                  className="min-w-0 flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm uppercase focus:outline-none"
                />
                <span className="rounded-xl border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700">
                  Remove
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-emerald-700">FRESHER10 applied — ₦360 off your order.</p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
            <p className="text-sm font-semibold text-gray-900">How do you want it?</p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl border border-gray-200 p-3">
                <span className="block font-semibold text-gray-900">Pickup</span>
                <span className="text-xs text-gray-500">Collect on campus</span>
              </div>
              <div className="rounded-xl border border-brand-500 bg-brand-50 p-3">
                <span className="block font-semibold text-gray-900">Delivery</span>
                <span className="text-xs text-gray-500">₦500</span>
              </div>
            </div>
            <label className="mt-4 block text-sm font-medium text-gray-700">Delivery address</label>
            <div className="mt-1 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-700">
              Moremi Hall, Block B, Room 214
            </div>
            <p className="mt-2 text-[11px] text-gray-500">
              Saved phone and address are remembered next time you check out.
            </p>

            <p className="mt-4 text-sm font-semibold text-gray-900">Payment</p>
            <div className="mt-2 space-y-2 text-sm">
              <div className="rounded-xl border border-brand-500 bg-brand-50 p-3">
                <span className="block font-semibold text-gray-900">Pay now with card</span>
                <span className="text-xs text-gray-500">Secured by Paystack (when a key is set)</span>
              </div>
              <div className="rounded-xl border border-gray-200 p-3">
                <span className="block font-semibold text-gray-900">Pay on delivery</span>
                <span className="text-xs text-gray-500">Cash or transfer when you receive the item</span>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Order tracking" note="Timeline, ETA, note, promo saving and Reorder">
        <article className="rounded-2xl border border-gray-100 bg-white p-4 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-gray-900">{order.shopName}</p>
              <p className="text-xs text-gray-500">11 Dec 2026, 14:32</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-bold uppercase text-blue-800">
                Accepted
              </span>
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">
                Pay on delivery
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-1">
            {['Order placed', 'Accepted', 'Ready', 'Completed'].map((step, index) => (
              <div key={step} className="flex flex-1 flex-col gap-1">
                <div className={`h-1.5 rounded-full ${index <= 1 ? 'bg-brand-500' : 'bg-gray-200'}`} />
                <span className={`text-[10px] ${index <= 1 ? 'font-semibold text-gray-700' : 'text-gray-400'}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>

          <ul className="mt-3 space-y-1 text-sm text-gray-700">
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.variantId ?? 'base'}`}
                className="flex justify-between gap-2"
              >
                <span className="truncate">
                  {item.qty} × {item.name}
                  {item.variantLabel ? ` · ${item.variantLabel}` : ''}
                </span>
                <span className="shrink-0">{naira(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2 text-sm">
            <span className="text-xs text-gray-500">🛵 {order.address}</span>
            <span className="font-bold text-gray-900">{naira(order.total)}</span>
          </div>

          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">📝 {order.note}</p>
          <p className="mt-1 text-xs font-medium text-brand-700">⏱ {prepTimeLabel(order.prepTime, order.fulfilment)}</p>
          <p className="mt-1 text-xs font-semibold text-emerald-700">🎟️ FRESHER10 saved you ₦360</p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-bold text-gray-700">
                ↻ Reorder
              </span>
              <span className="text-xs font-semibold text-red-600">Cancel order</span>
            </div>
            <span className="text-xs font-semibold text-gray-400">Rate after completion</span>
          </div>
        </article>
      </Section>

      <Section title="Order chat (no phone numbers)" note="Buyer ↔ vendor messages stay inside BarterBite">
        <div className="grid gap-4 lg:grid-cols-[1fr,26rem]">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
            <h3 className="text-lg font-extrabold text-gray-900">Talk about the order, not WhatsApp</h3>
            <p className="mt-1 text-sm text-gray-600">
              Every order has its own thread. Buyers and vendors can agree swaps, delivery details
              and substitutions without either side seeing the other’s phone number.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-gray-600">
              <li>🔒 Phone numbers stay private — chat is the only channel</li>
              <li>🤝 Trade requests use the same thread to agree the swap</li>
              <li>🧾 Messages are tied to one order, so context never gets lost</li>
            </ul>
            <p className="mt-4 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              Try typing below — this demo appends locally only
            </p>
          </div>

          <OrderChat order={order} user={null} role="buyer" embedded demo />
        </div>
      </Section>

      <Section title="Reviews" note={`Average ${rating.toFixed(1)} from ${reviews.length} completed orders`}>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-extrabold text-gray-900">{order.shopName}</h3>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
              {ratingStars(rating)} {rating.toFixed(1)} · {reviews.length}
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              ⏱ {prepTimeLabel(20)}
            </span>
          </div>
          <ul className="mt-4 space-y-2">
            {reviews.map((review) => (
              <li key={review.id} className="rounded-xl bg-gray-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-900">{review.buyerName}</span>
                  <span className="text-xs text-amber-500">{ratingStars(review.rating)}</span>
                </div>
                <p className="mt-1 text-sm text-gray-600">{review.comment}</p>
                <p className="mt-1 text-[11px] text-gray-400">{review.createdAtLabel}</p>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setReviewOpen(true)}
            className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100"
          >
            ★ Preview the review modal
          </button>
        </div>
      </Section>

      <Section title="Seller insights" note="Computed from the seller's order stream">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Orders today', value: 6 },
            { label: 'Value today', value: naira(18400) },
            { label: 'Needs action', value: 2 },
            { label: 'Completed', value: 31 },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-card">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{stat.label}</p>
              <p className="mt-1 text-lg font-extrabold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
          <h3 className="text-sm font-bold text-gray-900">Top sellers</h3>
          <ul className="mt-3 space-y-2">
            {[
              ['Jollof Rice', 18],
              ['Chapman (50cl)', 11],
              ['Puff-puff (6 pieces)', 7],
            ].map(([name, qty], index) => (
              <li key={name} className="flex items-center gap-3">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{name}</span>
                <span className="text-xs font-semibold text-gray-500">{qty} sold</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section title="Shop settings" note="Prep time and a vendor promo code">
        <div className="grid gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-card sm:grid-cols-2">
          <div>
            <span className="mb-1 block text-sm font-medium text-gray-700">Delivery fee (₦, 0 = pickup only)</span>
            <div className="rounded-xl border border-gray-300 px-3 py-2 text-sm">500</div>
          </div>
          <div>
            <span className="mb-1 block text-sm font-medium text-gray-700">Prep time (minutes)</span>
            <div className="rounded-xl border border-gray-300 px-3 py-2 text-sm">20</div>
          </div>
        </div>
        <div className="mt-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-card">
          <p className="text-sm font-semibold text-gray-800">Promo code</p>
          <p className="text-xs text-gray-500">
            Buyers enter this at checkout for a percentage off the item subtotal.
          </p>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <span className="mb-1 block text-sm font-medium text-gray-700">Code</span>
              <div className="rounded-xl border border-gray-300 px-3 py-2 text-sm uppercase">FRESHER10</div>
            </div>
            <div>
              <span className="mb-1 block text-sm font-medium text-gray-700">Discount (%)</span>
              <div className="rounded-xl border border-gray-300 px-3 py-2 text-sm">10</div>
            </div>
          </div>
        </div>
      </Section>

      <p className="mt-10 text-center text-xs text-gray-400">
        Sample preview · {shops.length} vendors · {products.length} products · 1 order · 2 reviews
      </p>

      <ProductSheet
        product={sheetProduct}
        onClose={() => setSheetProduct(null)}
        onAdd={() => setSheetProduct(null)}
        onTrade={(product) => {
          setSheetProduct(null);
          setTradeProduct(product);
        }}
        onOpenShop={() => setSheetProduct(null)}
        orderingDisabled={false}
      />

      <TradeRequestModal
        product={tradeProduct}
        open={Boolean(tradeProduct)}
        onClose={() => setTradeProduct(null)}
        demo
      />

      <ReviewModal
        order={reviewOpen ? order : null}
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        onSubmitted={() => setReviewOpen(false)}
      />
    </main>
  );
};

export default Preview;
