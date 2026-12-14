import { validateSaveAccount } from './account';

describe('validateSaveAccount', () => {
  it('requires an email', () => {
    expect(validateSaveAccount({ email: '', password: 'secret1' })).toBe('Enter the email you want to use.');
  });

  it('rejects a malformed email', () => {
    expect(validateSaveAccount({ email: 'not-an-email', password: 'secret1' })).toBe(
      'That email address does not look right.'
    );
  });

  it('requires a password', () => {
    expect(validateSaveAccount({ email: 'buyer@campus.edu', password: '' })).toBe('Enter a password.');
  });

  it('requires six characters', () => {
    expect(validateSaveAccount({ email: 'buyer@campus.edu', password: '12345' })).toBe(
      'Passwords need at least 6 characters.'
    );
  });

  it('accepts a valid email and password', () => {
    expect(validateSaveAccount({ email: ' buyer@campus.edu ', password: 'secret1' })).toBeNull();
  });
});
