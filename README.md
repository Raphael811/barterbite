# BarterBite

BarterBite is a campus marketplace for Nigerian universities. Students open shops, list
food, groceries, printing, gadgets and more, and fellow students order from them with
pickup or hostel delivery. It borrows the Chowdeck playbook (campus-scoped vendors,
catalogue, cart, checkout and live order status) and keeps a lightweight trade option
for students who would rather swap than buy.

## UI preview

Open `/preview` (or the "UI preview" link in the desktop footer) to see the
vendor cards, product sheet, checkout, order tracking, reviews and seller
insights rendered with sample data. It is a design gallery and does not write
to Firestore, so it works even before the security rules are deployed.

## What works today

- Pick your university (18 campuses); the choice is saved in `localStorage`
- Campus feed with vendor carousel, category chips and a search that covers vendors and products
- Recent searches remembered on the device, plus an "Open now" vendor filter
- Shareable shop links (`/shop/:shopId`) and product links (`?product=:id`)
- Vendor storefront pages with catalogue, pickup points, delivery fee and prep-time estimate
- Sellers add their own pickup points and landmarks (up to 8) alongside campus suggestions; the shop page shows every point and checkout only offers pickup when points exist
- Product detail sheet with quantity selection before adding to the cart
- Portion options (Small/Medium/Large) with their own prices; separate cards for
  proteins like chicken and turkey, so buyers build the plate they want
- Cart limited to one vendor per order (adding from another shop starts a new cart)
- In-app checkout: pickup point or delivery address, phone/email, order note, card payment
- Card payments through Paystack Inline at checkout, before the vendor sees the order
- Guest checkout via anonymous auth; no account needed to buy
- Optional save after checkout upgrades the guest session in place, so the same order and chat follow the new email without a uid change
- Buyer order tracking: placed → accepted → ready → completed, with cancel
- One-tap reorder from any past order, and saved phone/delivery details
- Prep-time estimates shown on the shop page, checkout and live orders
- Vendor promo codes with a percentage discount applied at checkout, surfaced in a
  "Deals on campus" rail so buyers see live offers
- Persistent "View cart" bar while browsing, plus "Add more" back into the same vendor
- Closed shops can be browsed and filled into a cart, but not checked out
- Seller dashboard: open a shop, add/hide/delete products, manage orders, edit settings
- Seller insights: today's orders and value, orders needing action, top sellers
- Paid shop boosts: sellers buy 3/7/14-day placement in the Sponsored row at the top of the feed
- Saved vendors (favourites) with a "Saved" filter in the feed and a list on the account page
- Ratings and reviews, writable only by buyers whose order is completed
- Trade requests sent through the platform as zero-value orders; no buyer ↔ vendor contact
  details are exposed, and vendors cannot be pulled off-platform
- "Ask to trade" on trade items, which opens an in-app request form (the phone
  number is stored privately and never shown to the vendor)
- Per-order in-app chat for buyers and vendors. Numbers are private by default and only
  unlock for the rider on an accepted delivery order, so trades and orders stay on BarterBite
- Firestore and Storage security rules under version control

## Stack

- React 18 (Create React App / `react-scripts` 5)
- Tailwind CSS 3
- Firebase Auth (email/password + anonymous), Firestore, Storage (project `barterbite-c735d`)
- Paystack Inline for card payments at checkout

## Getting started

```bash
npm install
npm start          # http://localhost:3000
npm run build      # production build in ./build
npm test           # test runner (no tests yet)
```

## Firebase setup

1. **Authentication → Sign-in method**: enable **Email/Password** and **Anonymous**.
2. **Firestore Database**: create the database, then publish the rules in `firestore.rules`.
3. **Storage**: create the default bucket, then publish `storage.rules`.

```bash
npm install -g firebase-tools
firebase login
firebase use barterbite-c735d
firebase deploy --only firestore:rules,storage
```

> Without these rules deployed, Firestore rejects writes (the client shows no shop/product
> data and checkout fails). Publish them before testing seller flows.

`src/firebase.js` is the only place Firebase is initialized. It reads
`REACT_APP_FIREBASE_*` environment variables and falls back to the public project config.
Copy `.env.example` to `.env.local` to override.

Firebase web API keys are public by design. Protect your data with the security rules,
not by hiding the key.

## Paystack

Add your public key to `.env.local` and restart the dev server:

```bash
REACT_APP_PAYSTACK_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxx
```

Without the key, a local development build uses a clearly labelled test payment so the
flow can be exercised. A production build refuses to take orders until the key is set.
The key is the *public* key; never put the secret key in a frontend app. Payment
verification should be done server-side (webhook or Verify API) before an order is
treated as settled. The current client marks orders paid from the Inline callback,
which is fine for a demo but not for production reconciliation.

### Shop boosts

Sellers can buy a boost from the **Boost** tab in the seller dashboard:

| Plan | Price | Duration |
| --- | --- | --- |
| `3d` | ₦500 | 3 days |
| `7d` | ₦1,000 | 7 days |
| `14d` | ₦1,800 | 14 days |

A boosted shop is pinned to the **Sponsored vendors** row at the top of the campus
feed and shows a "Sponsored" badge on its card. Only open shops appear in the row,
and boosting an already-boosted shop extends the expiry instead of restarting it.
Without a Paystack key, boosts activate without a charge for local demos.

Boost purchases are currently written straight to the shop document (`boostUntil`,
`boostPlan`, `boostReference`). Because Firestore rules trust the shop owner, a
seller could set these fields by hand. Production needs the Paystack webhook to be
the only writer of `boostUntil` (see the roadmap).

## Data model

`shops/{shopId}`

| Field | Type | Notes |
| --- | --- | --- |
| `ownerId` | string | Firebase Auth uid |
| `ownerName` | string | display name |
| `name`, `description` | string | shop identity |
| `universityId`, `universityName` | string | from `src/data/universities.js` |
| `pickupPoints` | string[] | seller-added pickup spots, campus suggestions or custom locations (at least 1) |
| `deliveryFee` | number | Naira, `0` means pickup only |
| `prepTime` | number | minutes the vendor needs to get an order ready |
| `promoCode` | string \| null | optional code buyers enter at checkout |
| `promoPercent` | number | 0-100 off the item subtotal when the code matches |
| `boostUntil` | timestamp \| null | shop is shown as "Boosted" until this time |
| `boostPlan` | string \| null | e.g. `3d`, `7d`, `14d` |
| `imageUrl` | string \| null | Storage download URL |
| `status` | string | `open` or `closed` |
| `createdAt` | timestamp | server timestamp |

`products/{productId}`

| Field | Type | Notes |
| --- | --- | --- |
| `shopId`, `shopName`, `shopOwnerId` | string | denormalised for cheap reads |
| `universityId` | string | campus feed filter |
| `name`, `description` | string | |
| `price` | number | Naira, `0` for trades; lowest portion price when `variants` exist |
| `variants` | array | optional portions: `{ id, label, price }`, e.g. Small ₦1,200 |
| `kind` | string | `sale` or `trade` |
| `category` | string | one of `src/data/categories.js` |
| `imageUrl` | string \| null | Storage download URL |
| `available` | boolean | sellers can hide items |
| `createdAt` | timestamp | server timestamp |

`orders/{orderId}`

| Field | Type | Notes |
| --- | --- | --- |
| `buyerId`, `buyerName` | string | buyer identity for the seller; contact details live in the private doc below |
| `shopId`, `shopName`, `shopOwnerId`, `universityId` | string | vendor snapshot |
| `items` | array | `{ productId, variantId, variantLabel, name, price, qty }` |
| `subtotal`, `deliveryFee`, `total` | number | Naira |
| `discount`, `promoCode` | number, string \| null | promo applied at checkout |
| `prepTime` | number | vendor prep-time snapshot in minutes |
| `fulfilment` | string | `pickup` or `delivery` |
| `pickupPoint`, `address` | string \| null | one of the two |
| `note` | string \| null | buyer instructions for the vendor |
| `paymentMethod` | string | `card`, or `none` for trades |
| `paymentStatus` | string | `unpaid` while payment is processing, `paid` once confirmed |
| `paymentReference` | string \| null | Paystack reference |
| `status` | string | `placed`, `accepted`, `ready`, `completed`, `cancelled` |
| `createdAt`, `updatedAt` | timestamp | server timestamps |

`orders/{orderId}/private/contact`

| Field | Type | Notes |
| --- | --- | --- |
| `buyerId` | string | owner of the contact details |
| `phone`, `email` | string \| null | never on the order document |
| `createdAt` | timestamp | server timestamp |

Only the buyer can read this document, plus the shop owner for a delivery order
whose status is `accepted`, `ready` or `completed`. The rider needs to call the
buyer. Pickup and trade orders never unlock it, so a vendor cannot harvest phone
numbers from fresh orders.

`orders/{orderId}/messages/{messageId}`

| Field | Type | Notes |
| --- | --- | --- |
| `senderId`, `senderName` | string | buyer or shop owner |
| `senderRole` | string | `buyer` or `vendor` |
| `body` | string | 1-500 characters |
| `createdAt` | timestamp | server timestamp |

Chat messages are append-only. The rules only allow the two people on the order to read
them or add a message as themselves, so no phone number needs to be exchanged.

`favorites/{uid}_{shopId}`

| Field | Type | Notes |
| --- | --- | --- |
| `userId` | string | owner of the saved list |
| `shopId`, `shopName`, `shopImageUrl`, `universityId` | string | vendor snapshot for the account list |
| `createdAt` | timestamp | server timestamp |

`reviews/{orderId}`

| Field | Type | Notes |
| --- | --- | --- |
| `orderId`, `shopId`, `shopName`, `shopOwnerId` | string | which order/shop is being rated |
| `buyerId`, `buyerName` | string | reviewer identity |
| `rating` | number | 1-5 stars |
| `comment` | string | optional, max 240 chars |
| `createdAt` | timestamp | server timestamp |

Reviews use the order id as the document id, and the rules require the referenced
order to belong to the buyer and be `completed`. One review per finished order.

## Project structure

```
src/
  App.jsx                    providers + routes (BrowserRouter) + overlays
  index.js                   React root
  firebase.js                Firebase init, exports auth / db / storage
  components/                Navbar, BottomNav, AuthModal, CartDrawer,
                             CheckoutSheet, ProductSheet, ReviewModal,
                             TradeRequestModal, BoostPanel, OrderChat, VendorCard,
                             ProductCard, EmptyState, ErrorBanner
  contexts/                  CampusContext, CartContext, FirebaseContext
  data/                      universities, categories
  hooks/                     useAuth, useShops, useProducts, useOrders,
                             useFavorites, useReviews, useOrderMessages
  lib/                       cart, reviews, analytics, eta, promo, chat,
                             checkoutPrefs, recentSearches, paystack, boosts
  pages/                     Feed, Shop, Orders, SellerDashboard, Account, Preview
  utils/                     firebaseErrors, uploadImage
firestore.rules
storage.rules
firebase.json
vercel.json                  SPA rewrites so /shop/:id deep links work
```

## Deploying

The frontend deploys as a static site (currently Vercel). `npm run build` produces
`build/`, which any static host can serve. Set `REACT_APP_PAYSTACK_PUBLIC_KEY` (and any
Firebase overrides) in the host's environment settings before building.

## Roadmap

- [x] Campus feed with live Firestore vendors and products
- [x] Vendor storefronts, single-vendor cart and card payment at checkout
- [x] Order lifecycle for buyers and sellers
- [x] Shop setup, product management and pickup/delivery settings
- [x] Firestore/Storage security rules under version control
- [x] Shareable shop links, product detail sheet and saved vendors
- [x] Ratings and order reviews tied to completed orders
- [x] Seller insights, reorder and saved checkout details
- [x] Platform trade requests with no vendor contact sharing
- [x] Reorder, saved checkout details, prep-time ETAs and promo codes
- [x] Recent searches, "Open now" filter and shareable product links
- [x] Paid shop boosts with a Sponsored row in the campus feed
- [x] Per-order in-app chat; buyer numbers private until a delivery order is accepted
- [ ] Server-side Paystack verification (Cloud Function webhook)
- [ ] Rider/delivery handoff and live rider tracking
- [ ] Push/SMS notifications for order status
- [ ] Address book with multiple saved delivery addresses
