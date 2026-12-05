export function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePassword(password = '', minLength = 6) {
  if (!password || password.length < minLength) {
    return `Password must be at least ${minLength} characters long.`;
  }
  return null;
}

export function validateRequired(value, fieldLabel = 'This field') {
  if (!value || !String(value).trim()) {
    return `${fieldLabel} is required.`;
  }
  return null;
}