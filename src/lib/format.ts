/** Formatting helpers. Pure functions, no locale APIs, so output is identical on every device. */

/** Groups digits the Indian way: 1,25,000 and 1,00,00,000 */
export function groupIndian(integerDigits: string): string {
  if (integerDigits.length <= 3) return integerDigits;
  const lastThree = integerDigits.slice(-3);
  const rest = integerDigits.slice(0, -3);
  const restGrouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${restGrouped},${lastThree}`;
}

/**
 * Rupees in Indian format, such as ₹1,25,000.
 * Rounds to the nearest rupee unless `decimals: 2` is passed.
 */
export function formatINR(amount: number, options: { decimals?: 0 | 2 } = {}): string {
  const decimals = options.decimals ?? 0;
  const negative = amount < 0;
  const factor = decimals === 2 ? 100 : 1;
  const scaled = Math.round(Math.abs(amount) * factor);
  const whole = Math.floor(scaled / factor);
  let text = `₹${groupIndian(String(whole))}`;
  if (decimals === 2) {
    const paise = String(scaled % 100).padStart(2, '0');
    text += `.${paise}`;
  }
  return negative ? `-${text}` : text;
}

/** Rate per gram, such as ₹12,000/g */
export function formatRate(ratePerGram: number): string {
  return `${formatINR(ratePerGram)}/g`;
}

/** Grams with 3 decimals, such as 2.605 g */
export function formatGrams(grams: number): string {
  return `${grams.toFixed(3)} g`;
}

/** Signed rupee change, such as +₹55 or −₹2 */
export function formatChange(amount: number): string {
  if (amount === 0) return '₹0';
  const sign = amount > 0 ? '+' : '−';
  return `${sign}${formatINR(Math.abs(amount))}`;
}

/** Signed percentage with 2 decimals, such as +0.42% */
export function formatPercentChange(percent: number): string {
  if (percent === 0) return '0.00%';
  const sign = percent > 0 ? '+' : '−';
  return `${sign}${Math.abs(percent).toFixed(2)}%`;
}

/** 1st, 2nd, 3rd, 4th … 11th, 12th, 13th, 21st */
export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/** +91 98765 43210 */
export function formatMobile(mobile: string): string {
  if (mobile.length !== 10) return mobile;
  return `+91 ${mobile.slice(0, 5)} ${mobile.slice(5)}`;
}

/** +91 98XXX XX210 */
export function maskMobile(mobile: string): string {
  if (mobile.length !== 10) return mobile;
  return `+91 ${mobile.slice(0, 2)}XXX XX${mobile.slice(7)}`;
}

/** First word of a full name, for greetings */
export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? '';
}

/** Initials for avatars, such as PS */
export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase();
}
