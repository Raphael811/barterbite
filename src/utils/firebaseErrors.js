// Turns Firebase error codes into messages a trader can act on.
const messages = {
  'auth/invalid-email': 'That email address does not look right.',
  'auth/missing-password': 'Enter a password.',
  'auth/weak-password': 'Passwords need at least 6 characters.',
  'auth/email-already-in-use': 'An account already exists for that email. Try signing in.',
  'auth/credential-already-in-use': 'That email already has an account. Use a different email to keep this guest order.',
  'auth/provider-already-linked': 'This session already has a login.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/user-not-found': 'No account found for that email.',
  'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
  'auth/operation-not-allowed':
    'This sign-in method is disabled in your Firebase project. Enable it under Authentication → Sign-in method.',
  'auth/unauthorized-domain': 'This domain is not authorised in Firebase Authentication settings.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'permission-denied':
    'Firestore is blocking this action. Publish the rules in firestore.rules from the Firebase console.',
  'failed-precondition': 'Firestore needs an index for this query. Check the browser console for the link.',
  unavailable: 'Could not reach Firebase. Check your connection and try again.',
};

export const friendlyError = (error, fallback = 'Something went wrong. Try again.') => {
  const code = error?.code ?? '';
  if (messages[code]) return messages[code];

  const prefix = code.split('/')[0];
  if (prefix === 'auth' && code) {
    return error?.message?.replace('Firebase: ', '') ?? fallback;
  }
  return error?.message ?? fallback;
};
