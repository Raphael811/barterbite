# BarterBite

BarterBite is a React web app where people trade or sell locally grown and prepared food —
a marketplace for neighbourhood food barter in Nigeria (₦ pricing, state/city selection,
English/Yoruba/Igbo/Hausa UI).

## What works today

- Marketplace feed backed by Firestore, live-updating via `onSnapshot`
- Search by text, plus filters for category, trade/sale type and state
- Post a listing: name, description, category, trade/sale, price (₦), state/city, optional photo
- Sign in with email/password, or continue as a guest (anonymous auth)
- Owners can mark listings sold/traded or delete them
- Visitors can register interest; the count is shown on the card
- Firestore and Storage security rules under version control

## Stack

- React 18 (Create React App / `react-scripts` 5)
- Tailwind CSS 3
- Firebase: Authentication, Firestore, Storage (project `barterbite-c735d`)

## Getting started

```bash
npm install
npm start          # http://localhost:3000
npm run build      # production build in ./build
npm test           # test runner (no tests yet)
```

## Firebase setup

1. **Authentication → Sign-in method**: enable **Email/Password** and **Anonymous**.
2. **Firestore Database**: create the database, then publish the rules in `firestore.rules`:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use barterbite-c735d
   firebase deploy --only firestore:rules,storage
   ```

3. **Storage**: create the default bucket, then the same command publishes `storage.rules`.

`src/firebase.js` is the only place Firebase is initialized. It reads
`REACT_APP_FIREBASE_*` environment variables and falls back to the public project config.
Copy `.env.example` to `.env.local` to override.

Firebase web API keys are public by design — protect your data with the security rules,
not by hiding the key.

## Data model

`listings/{listingId}`

| Field | Type | Notes |
| --- | --- | --- |
| `title` | string | 3+ characters |
| `description` | string | 10+ characters |
| `category` | string | one of `src/data/categories.js` |
| `type` | string | `trade` or `sale` |
| `price` | number | Naira, `0` for trades |
| `state` / `city` | string | from `src/data/locations.js` |
| `imageUrl` | string \| null | Storage download URL |
| `ownerId` | string | Firebase Auth uid |
| `ownerName` | string | display name or "Guest trader" |
| `status` | string | `available`, `sold`, `traded` |
| `interestCount` | number | incremented by interested visitors |
| `createdAt` / `updatedAt` | timestamp | server timestamps |

## Project structure

```
public/
  index.html            CRA entry document
src/
  App.jsx               Providers + shell (navbar, feed, footer)
  index.js              React root
  firebase.js           Firebase init, exports auth / db / storage
  index.css             Tailwind directives + base styles
  components/           Navbar, AuthModal, SearchBar, LocationSelector,
                        ListingCard, CreateListing, StarRating, EmptyState, ErrorBanner
  contexts/             LanguageContext, FirebaseContext
  data/                 translations, locations, categories
  hooks/                useAuth, useListings
  pages/                Home
  utils/                format, firebaseErrors
firestore.rules
storage.rules
firebase.json
```

## Deploying

The frontend deploys as a static site (currently Vercel). `npm run build` produces `build/`,
which any static host can serve.

## Roadmap

- [x] Single Firebase initialization, clean CRA entry point, working build
- [x] Marketplace feed with live Firestore listings
- [x] Create-listing form with image upload to Storage
- [x] Auth flows (email/password + guest)
- [x] Firestore/Storage security rules under version control
- [ ] Trade offers between users (offer → accept/reject)
- [ ] In-app messaging tied to a listing
- [ ] Profile page with trade history and ratings
- [ ] Tests around filtering and listing creation
