import { addMonthsToKey, diffDays, formatTime, relativeDay } from './dates';
import { firstName, formatChange, formatGrams, formatINR, formatMobile, initials, maskMobile, ordinal } from './format';
import { isValidIndianMobile, isValidPan, maskPan } from './validation';

describe('formatINR', () => {
  it.each([
    [0, '₹0'],
    [999, '₹999'],
    [1000, '₹1,000'],
    [12000, '₹12,000'],
    [125000, '₹1,25,000'],
    [1234567, '₹12,34,567'],
    [10000000, '₹1,00,00,000'],
    [-1500, '-₹1,500'],
  ])('%d → %s', (amount, expected) => {
    expect(formatINR(amount)).toBe(expected);
  });

  it('rounds to the rupee by default and shows paise on request', () => {
    expect(formatINR(11516.31)).toBe('₹11,516');
    expect(formatINR(11516.31, { decimals: 2 })).toBe('₹11,516.31');
    expect(formatINR(100000.5, { decimals: 2 })).toBe('₹1,00,000.50');
  });
});

describe('other formatters', () => {
  it('formats grams, changes and ordinals', () => {
    expect(formatGrams(2.605)).toBe('2.605 g');
    expect(formatGrams(0.44)).toBe('0.440 g');
    expect(formatChange(55)).toBe('+₹55');
    expect(formatChange(-2)).toBe('−₹2');
    expect(['1', '2', '3', '4', '11', '12', '21'].map((n) => ordinal(Number(n)))).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '11th',
      '12th',
      '21st',
    ]);
  });

  it('formats and masks mobile numbers', () => {
    expect(formatMobile('9876543210')).toBe('+91 98765 43210');
    expect(maskMobile('9876543210')).toBe('+91 98XXX XX210');
  });

  it('extracts names', () => {
    expect(firstName('Priya Sharma')).toBe('Priya');
    expect(initials('Priya Sharma')).toBe('PS');
    expect(initials('Priya')).toBe('P');
  });
});

describe('validation', () => {
  it('accepts 10-digit numbers starting with 6 to 9', () => {
    expect(isValidIndianMobile('9876543210')).toBe(true);
    expect(isValidIndianMobile('6000000000')).toBe(true);
    expect(isValidIndianMobile('5876543210')).toBe(false);
    expect(isValidIndianMobile('987654321')).toBe(false);
    expect(isValidIndianMobile('98765432100')).toBe(false);
    expect(isValidIndianMobile('98765abcde')).toBe(false);
  });

  it('validates and masks PAN', () => {
    expect(isValidPan('ABCPS1234K')).toBe(true);
    expect(isValidPan('ABC1234K')).toBe(false);
    expect(maskPan('ABCPS1234K')).toBe('XXXXX1234X');
  });
});

describe('dates', () => {
  it('counts days and months', () => {
    expect(diffDays('2026-12-24', '2026-12-29')).toBe(5);
    expect(diffDays('2026-12-29', '2026-12-24')).toBe(-5);
    expect(addMonthsToKey('2026-06-29', 6)).toBe('2026-12-29');
  });

  it('describes relative days', () => {
    expect(relativeDay('2026-12-29', '2026-12-24')).toBe('in 5 days');
    expect(relativeDay('2026-12-25', '2026-12-24')).toBe('tomorrow');
    expect(relativeDay('2026-12-24', '2026-12-24')).toBe('today');
    expect(relativeDay('2026-12-20', '2026-12-24')).toBe('4 days ago');
  });

  it('formats 12-hour times', () => {
    expect(formatTime(new Date(2026, 11, 24, 10, 30))).toBe('10:30 AM');
    expect(formatTime(new Date(2026, 11, 24, 0, 5))).toBe('12:05 AM');
    expect(formatTime(new Date(2026, 11, 24, 15, 0))).toBe('3:00 PM');
  });
});
