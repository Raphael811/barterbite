// Validates the optional upgrade from a guest session to a permanent account.
// Kept separate so the rules are easy to test without touching Firebase.
export const validateSaveAccount = ({ email = '', password = '' } = {}) => {
  const cleanEmail = email.trim();
  if (!cleanEmail) return 'Enter the email you want to use.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return 'That email address does not look right.';
  if (!password) return 'Enter a password.';
  if (password.length < 6) return 'Passwords need at least 6 characters.';
  return null;
};
