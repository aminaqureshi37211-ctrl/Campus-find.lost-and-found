export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Accepts common university email endings such as .edu, .edu.ng or .ac.uk.
export const UNIVERSITY_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.(edu|edu\.[a-z]{2}|ac\.[a-z]{2})$/i;

export function isUniversityEmail(email) {
  return UNIVERSITY_EMAIL_PATTERN.test(String(email).trim());
}

export function validateFullName(name) {
  const clean = String(name).trim();
  if (!clean) return 'Please enter your full name.';
  if (clean.length < 3) return 'Full name must be at least 3 characters.';
  if (!/^[a-zA-Z][a-zA-Z\s.'-]*$/.test(clean)) return 'Use letters, spaces, apostrophes or hyphens only.';
  return '';
}

export function validateUniversityEmail(email) {
  const clean = String(email).trim();
  if (!clean) return 'Please enter your university email.';
  if (!EMAIL_PATTERN.test(clean)) return 'Enter a valid email address, like name@campus.edu.';
  if (!isUniversityEmail(clean)) return 'Use a university email ending in .edu, .edu.ng or .ac.uk.';
  return '';
}

export function validateRegistrationNumber(regNo) {
  const clean = String(regNo).trim();
  if (!clean) return 'Please enter your student registration number.';
  if (clean.length < 5) return 'Registration number must be at least 5 characters.';
  if (!/^[A-Za-z0-9/-]+$/.test(clean)) return 'Use letters, numbers, hyphens or slashes only.';
  return '';
}

export function validatePassword(password) {
  const value = String(password);
  if (!value) return 'Please enter a password.';
  if (value.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Password must include at least one letter and one number.';
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match. Please retype them.';
  return '';
}

export function validateItemName(name) {
  const clean = String(name).trim();
  if (!clean) return 'Please enter the item name.';
  if (clean.length < 3) return 'Item name must be at least 3 characters.';
  if (clean.length > 60) return 'Item name must be 60 characters or fewer.';
  return '';
}

export function validateDescription(description) {
  const clean = String(description).trim();
  if (!clean) return 'Please describe the item.';
  if (clean.length < 20) return 'Add a little more detail (at least 20 characters).';
  if (clean.length > 600) return 'Description must be 600 characters or fewer.';
  return '';
}

export function validateItemDate(date, label) {
  const value = String(date);
  if (!value) return `Please select the date the item was ${label}.`;
  const selected = new Date(`${value}T12:00:00`);
  if (Number.isNaN(selected.getTime())) return 'Please enter a valid date.';
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (selected.getTime() > today.getTime()) return 'The date cannot be in the future.';
  return '';
}

export function validateClaimMessage(message) {
  const clean = String(message).trim();
  if (!clean) return 'Please add a message to support your claim.';
  if (clean.length < 15) return 'Add a little more detail (at least 15 characters).';
  if (clean.length > 500) return 'Message must be 500 characters or fewer.';
  return '';
}
