import { useFirebase } from '../contexts/FirebaseContext';

// Convenience wrapper so components can depend on auth only.
export const useAuth = () => {
  const {
    user,
    authReady,
    error,
    clearError,
    signInGuest,
    signInWithEmail,
    signUpWithEmail,
    linkGuestToEmail,
    signOutUser,
  } = useFirebase();

  return {
    user,
    authReady,
    error,
    clearError,
    signInGuest,
    signInWithEmail,
    signUpWithEmail,
    linkGuestToEmail,
    signOutUser,
    isSignedIn: Boolean(user),
  };
};
