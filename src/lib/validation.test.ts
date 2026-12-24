import { dobError, formatDobInput, isValidPin } from './validation';

describe('date of birth', () => {
  const today = new Date(2026, 11, 24);

  it('accepts a real date for an adult', () => {
    expect(dobError('1990-08-14', today)).toBeNull();
  });

  it('accepts someone who turns 18 today', () => {
    expect(dobError('2008-12-24', today)).toBeNull();
  });

  it('rejects someone who turns 18 tomorrow', () => {
    expect(dobError('2008-12-25', today)).toMatch(/18 or older/);
  });

  it('rejects dates that do not exist and wrong formats', () => {
    expect(dobError('1990-02-30', today)).toMatch(/does not exist/);
    expect(dobError('14-08-1990', today)).toMatch(/YYYY-MM-DD/);
    expect(dobError('', today)).toMatch(/YYYY-MM-DD/);
  });

  it('inserts dashes while typing', () => {
    expect(formatDobInput('1990')).toBe('1990');
    expect(formatDobInput('199008')).toBe('1990-08');
    expect(formatDobInput('19900814')).toBe('1990-08-14');
    expect(formatDobInput('1990-08-14xyz9')).toBe('1990-08-14');
  });
});

describe('PIN code', () => {
  it('needs 6 digits not starting with 0', () => {
    expect(isValidPin('226010')).toBe(true);
    expect(isValidPin('026010')).toBe(false);
    expect(isValidPin('22601')).toBe(false);
  });
});
