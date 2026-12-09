const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test((email || '').trim());
}

export function validateSignupForm({ name, email, phone, password, confirmPassword }) {
  if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
    return 'All required fields must be filled in.';
  }
  if (name.trim().length < 2) {
    return 'Name must be at least 2 characters long.';
  }
  if (!isValidEmail(email)) {
    return 'Please enter a valid email address.';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}
