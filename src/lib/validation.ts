/** Input validation. Pure functions shared by screens and services. */

/** 10-digit Indian mobile number starting with 6, 7, 8 or 9 */
export function isValidIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(value);
}

/** Keeps digits only, up to `max` characters */
export function digitsOnly(value: string, max: number): string {
  return value.replace(/\D/g, '').slice(0, max);
}

export function isValidName(value: string): boolean {
  return value.trim().length >= 2;
}

/** PAN format: 5 letters, 4 digits, 1 letter */
export function isValidPan(value: string): boolean {
  return /^[A-Z]{5}\d{4}[A-Z]$/.test(value.trim().toUpperCase());
}

/** XXXXX1234X */
export function maskPan(value: string): string {
  const pan = value.trim().toUpperCase();
  if (pan.length !== 10) return pan;
  return `XXXXX${pan.slice(5, 9)}X`;
}

export function isValidEmail(value: string): boolean {
  return value.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** Problem with a date of birth typed as YYYY-MM-DD, or null. Customers must be 18 or older. */
export function dobError(dob: string, today: Date = new Date()): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob.trim());
  if (!match) return 'Enter your date of birth as YYYY-MM-DD, for example 1990-08-14.';
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return 'That date does not exist. Please check it.';
  }
  let age = today.getFullYear() - y;
  if (today.getMonth() < m - 1 || (today.getMonth() === m - 1 && today.getDate() < d)) age -= 1;
  if (age < 18) return 'You must be 18 or older to save with us.';
  if (age > 110) return 'Please check the year of birth.';
  return null;
}

/** Inserts the dashes while a date is typed: 19900814 → 1990-08-14 */
export function formatDobInput(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
}

/** Indian PIN code: 6 digits, not starting with 0 */
export function isValidPin(pin: string): boolean {
  return /^[1-9]\d{5}$/.test(pin.trim());
}
