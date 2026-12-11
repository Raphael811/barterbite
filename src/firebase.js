// src/firebase.js
// Single source of truth for Firebase initialization.
// Every other module imports the shared app/auth/db/storage instances from here.
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || 'AIzaSyCL3nmvDtX7QO-xqVCVQg3vGVD2weVhgpM',
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || 'barterbite-c735d.firebaseapp.com',
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || 'barterbite-c735d',
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || 'barterbite-c735d.firebasestorage.app',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || '77392068948',
  appId: process.env.REACT_APP_FIREBASE_APP_ID || '1:77392068948:web:036761985e672f80f708c1',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
