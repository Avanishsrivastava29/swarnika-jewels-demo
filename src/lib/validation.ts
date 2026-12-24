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
