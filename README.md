# BarterBite

BarterBite is a React web app where people trade or sell locally grown and prepared food —
a marketplace for neighbourhood food barter in Nigeria (₦ pricing, state/city selection,
English/Yoruba/Igbo/Hausa UI).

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

## Firebase configuration

`src/firebase.js` is the **single** place Firebase is initialized. It reads
`REACT_APP_FIREBASE_*` environment variables and falls back to the public project config.
Copy `.env.example` to `.env.local` to override.

Firebase web API keys are public by design — protect your data with Firestore/Storage
security rules, not by hiding the key.

## Project structure (current)

```
public/
  index.html          CRA entry document
src/
  index.js            React root
  App.jsx             App shell + language/Firebase providers (UI still placeholder)
  firebase.js         Firebase init, exports auth / db / storage
  index.css           Tailwind directives + base styles
```

The app is being split from the single `App.jsx` into the structure below.

## Planned structure

```
src/
  components/   Navbar, Marketplace, ListingCard, CreateListing, Profile, ...
  contexts/     LanguageContext, FirebaseContext
  pages/        Home, ListingDetails, ProfilePage
  data/         translations, locations, categories
  hooks/        useListings, useAuth, useNotifications
  utils/        formatDate, firebasePaths
```

## Roadmap

- [x] Single Firebase initialization, clean CRA entry point, working build
- [ ] Marketplace feed with live Firestore listings
- [ ] Create-listing form with image upload to Storage
- [ ] Auth flows (Google + anonymous)
- [ ] Trade offers and in-app messaging
- [ ] Firestore/Storage security rules under version control
