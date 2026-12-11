# BarterBite

BarterBite is a campus marketplace for Nigerian universities. Students open shops, list
food, groceries, printing, gadgets and more, and fellow students order from them with
pickup or hostel delivery. It borrows the Chowdeck playbook — campus-scoped vendors,
catalogue, cart, checkout and live order status — and keeps a lightweight trade option
for students who would rather swap than buy.

## What works today

- Pick your university (18 campuses); the choice is saved in `localStorage`
- Campus feed with vendor carousel, category chips and search
- Vendor storefront pages with catalogue, pickup points, delivery fee and WhatsApp link
- Cart limited to one vendor per order (adding from another shop starts a new cart)
- In-app checkout: pickup point or delivery address, phone/email, cash on delivery or card
- Card payments through Paystack Inline (enabled when a public key is set)
- Guest checkout via anonymous auth — no account needed to buy
- Buyer order tracking: placed → accepted → ready → completed, with cancel
- Seller dashboard: open a shop, add/hide/delete products, manage orders, edit settings
- "Ask to trade" on trade items, which opens a pre-filled WhatsApp chat with the vendor
- Firestore and Storage security rules under version control

## Stack

- React 18 (Create React App / `react-scripts` 5)
- Tailwind CSS 3
- Firebase Auth (email/password + anonymous), Firestore, Storage (project `barterbite-c735d`)
- Paystack Inline for card payments (optional)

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

Firebase web API keys are public by design — protect your data with the security rules,
not by hiding the key.

## Paystack

Add your public key to `.env.local` and restart the dev server:

```bash
REACT_APP_PAYSTACK_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxx
```

Without the key the card option is disabled and checkout uses “pay on delivery/pickup”.
The key is the *public* key; never put the secret key in a frontend app. Payment
verification should be done server-side (webhook or Verify API) before an order is
treated as settled — the current client marks orders paid from the Inline callback,
which is fine for a demo but not for production reconciliation.

## Data model

`shops/{shopId}`

| Field | Type | Notes |
| --- | --- | --- |
| `ownerId` | string | Firebase Auth uid |
| `ownerName` | string | display name |
| `name`, `description` | string | shop identity |
| `universityId`, `universityName` | string | from `src/data/universities.js` |
| `pickupPoints` | string[] | campus landmarks for pickup orders |
| `deliveryFee` | number | Naira, `0` means pickup only |
| `whatsapp` | string \| null | used by the trade flow |
| `imageUrl` | string \| null | Storage download URL |
| `status` | string | `open` or `closed` |
| `createdAt` | timestamp | server timestamp |

`products/{productId}`

| Field | Type | Notes |
| --- | --- | --- |
| `shopId`, `shopName`, `shopOwnerId`, `shopWhatsapp` | string | denormalised for cheap reads |
| `universityId` | string | campus feed filter |
| `name`, `description` | string | |
| `price` | number | Naira, `0` for trades |
| `kind` | string | `sale` or `trade` |
| `category` | string | one of `src/data/categories.js` |
| `imageUrl` | string \| null | Storage download URL |
| `available` | boolean | sellers can hide items |
| `createdAt` | timestamp | server timestamp |

`orders/{orderId}`

| Field | Type | Notes |
| --- | --- | --- |
| `buyerId`, `buyerName`, `buyerPhone`, `buyerEmail` | string | buyer identity for the seller |
| `shopId`, `shopName`, `shopOwnerId`, `universityId` | string | vendor snapshot |
| `items` | array | `{ productId, name, price, qty }` |
| `subtotal`, `deliveryFee`, `total` | number | Naira |
| `fulfilment` | string | `pickup` or `delivery` |
| `pickupPoint`, `address` | string \| null | one of the two |
| `paymentMethod` | string | `cash` or `paystack` |
| `paymentStatus` | string | `unpaid` or `paid` |
| `paymentReference` | string \| null | Paystack reference |
| `status` | string | `placed`, `accepted`, `ready`, `completed`, `cancelled` |
| `createdAt`, `updatedAt` | timestamp | server timestamps |

## Project structure

```
src/
  App.jsx                    providers + view routing + overlays
  index.js                   React root
  firebase.js                Firebase init, exports auth / db / storage
  components/                Navbar, BottomNav, AuthModal, CartDrawer,
                             CheckoutSheet, VendorCard, ProductCard, EmptyState, ErrorBanner
  contexts/                  CampusContext, CartContext, FirebaseContext
  data/                      universities, categories
  hooks/                     useAuth, useShops, useProducts, useOrders
  lib/                       paystack (script loader + inline payment)
  pages/                     Feed, Shop, Orders, SellerDashboard, Account
  utils/                     firebaseErrors, uploadImage
firestore.rules
storage.rules
firebase.json
```

## Deploying

The frontend deploys as a static site (currently Vercel). `npm run build` produces
`build/`, which any static host can serve. Set `REACT_APP_PAYSTACK_PUBLIC_KEY` (and any
Firebase overrides) in the host's environment settings before building.

## Roadmap

- [x] Campus feed with live Firestore vendors and products
- [x] Vendor storefronts, single-vendor cart and Paystack/cash checkout
- [x] Order lifecycle for buyers and sellers
- [x] Shop setup, product management and pickup/delivery settings
- [x] Firestore/Storage security rules under version control
- [ ] Server-side Paystack verification (Cloud Function webhook)
- [ ] Ratings and order reviews
- [ ] Rider/delivery handoff and ETA
- [ ] Push/SMS notifications for order status
- [ ] Tests around cart rules, checkout totals and order transitions
