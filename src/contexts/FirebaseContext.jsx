import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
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

  // Upgrades the current guest session to an email/password account without
  // changing its uid, so every order and chat already placed stays attached.
  const linkGuestToEmail = useCallback(async (email, password, displayName) => {
    if (!auth.currentUser || !auth.currentUser.isAnonymous) {
      throw new Error('Your orders are already saved to an account.');
    }

    try {
      const credential = EmailAuthProvider.credential(email, password);
      const result = await linkWithCredential(auth.currentUser, credential);
      if (displayName) {
        try {
          await updateProfile(result.user, { displayName });
        } catch {
          // The login is what matters; a missing display name is not fatal.
        }
      }
      setUser({ ...auth.currentUser, isAnonymous: false });
      return result.user;
    } catch (linkError) {
      if (linkError?.code === 'auth/email-already-in-use' || linkError?.code === 'auth/credential-already-in-use') {
        throw new Error('That email already has an account. Use a different email so this guest order stays with you.');
      }
      throw new Error(friendlyError(linkError, 'Could not save your orders.'));
    }
  }, []);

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
      linkGuestToEmail,
      signOutUser,
    }),
    [user, authReady, error, clearError, signInGuest, signInWithEmail, signUpWithEmail, linkGuestToEmail, signOutUser]
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (!context) throw new Error('useFirebase must be used within FirebaseProvider');
  return context;
};
