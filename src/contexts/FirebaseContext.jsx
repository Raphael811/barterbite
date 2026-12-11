import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, db, storage } from '../firebase';
import { friendlyError } from '../utils/firebaseErrors';

const FirebaseContext = createContext(null);

export const FirebaseProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        setUser(nextUser);
        setAuthReady(true);
      },
      (authError) => {
        setError(friendlyError(authError));
        setAuthReady(true);
      }
    );
    return unsubscribe;
  }, []);

  // Runs an auth call and converts Firebase errors into a readable message.
  const run = useCallback(async (operation) => {
    setError(null);
    try {
      return await operation();
    } catch (operationError) {
      setError(friendlyError(operationError));
      return null;
    }
  }, []);

  const signInGuest = useCallback(() => run(() => signInAnonymously(auth)), [run]);

  const signInWithEmail = useCallback(
    (email, password) => run(() => signInWithEmailAndPassword(auth, email, password)),
    [run]
  );

  const signUpWithEmail = useCallback(
    async (email, password, displayName) => {
      const credential = await run(async () => {
        const created = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) await updateProfile(created.user, { displayName });
        return created;
      });
      if (credential && displayName) {
        // updateProfile does not re-emit onAuthStateChanged with the new name.
        setUser({ ...auth.currentUser });
      }
      return credential;
    },
    [run]
  );

  const signOutUser = useCallback(() => run(() => signOut(auth)), [run]);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
      auth,
      db,
      storage,
      user,
      authReady,
      error,
      clearError,
      signInGuest,
      signInWithEmail,
      signUpWithEmail,
      signOutUser,
    }),
    [user, authReady, error, clearError, signInGuest, signInWithEmail, signUpWithEmail, signOutUser]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) throw new Error('useFirebase must be used within FirebaseProvider');
  return context;
};
