/**
 * Date helpers that work in the device's local time.
 * Days are stored as "day keys" (YYYY-MM-DD) and moments as ISO timestamps.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_MS = 24 * 60 * 60 * 1000;

export function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Local midnight of a day key */
export function fromDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function todayKey(now: Date = new Date()): string {
  return toDayKey(now);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function addDaysToKey(key: string, days: number): string {
  return toDayKey(addDays(fromDayKey(key), days));
}

/** Adds calendar months, clamping to the last day of shorter months (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(date: Date, months: number): Date {
  const day = date.getDate();
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1, date.getHours(), date.getMinutes());
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, lastDay));
  return target;
}

export function addMonthsToKey(key: string, months: number): string {
  return toDayKey(addMonths(fromDayKey(key), months));
}

/** Whole calendar days from `from` to `to` (positive when `to` is later). */
export function diffDays(fromKey: string, toKey: string): number {
  const a = fromDayKey(fromKey);
  const b = fromDayKey(toKey);
  // Use UTC to ignore daylight-saving shifts
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / DAY_MS);
}

export function shiftIso(iso: string, days: number): string {
  return new Date(new Date(iso).getTime() + days * DAY_MS).toISOString();
}

/** A moment today at the given local time, as an ISO timestamp */
export function isoAtTime(day: Date, hour: number, minute: number): string {
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);
  return d.toISOString();
}

/** 24 Dec 2026 */
export function formatDate(input: Date | string): string {
  const d = typeof input === 'string' ? parseAny(input) : input;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** 24 Dec */
export function formatDayMonth(input: Date | string): string {
  const d = typeof input === 'string' ? parseAny(input) : input;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Thu */
export function formatWeekday(input: Date | string): string {
  const d = typeof input === 'string' ? parseAny(input) : input;
  return WEEKDAYS[d.getDay()] ?? '';
}

/** 10:30 AM */
export function formatTime(input: Date | string): string {
  const d = typeof input === 'string' ? parseAny(input) : input;
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${suffix}`;
}

/** 24 Dec 2026, 10:30 AM */
export function formatDateTime(input: Date | string): string {
  return `${formatDate(input)}, ${formatTime(input)}`;
}

/** "today", "tomorrow", "in 5 days", "yesterday", "3 days ago" */
export function relativeDay(targetKey: string, today: string): string {
  const diff = diffDays(today, targetKey);
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  if (diff === -1) return 'yesterday';
  if (diff > 1) return `in ${diff} days`;
  return `${Math.abs(diff)} days ago`;
}

/** "Today, 10:30 AM", "Yesterday, 9:00 AM" or "21 Dec, 4:15 PM" */
export function formatMoment(iso: string, now: Date = new Date()): string {
  const key = toDayKey(new Date(iso));
  const diff = diffDays(key, toDayKey(now));
  const time = formatTime(iso);
  if (diff === 0) return `Today, ${time}`;
  if (diff === 1) return `Yesterday, ${time}`;
  return `${formatDayMonth(iso)}, ${time}`;
}

/** "Good morning" / "Good afternoon" / "Good evening" */
export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function parseAny(value: string): Date {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? fromDayKey(value) : new Date(value);
}
