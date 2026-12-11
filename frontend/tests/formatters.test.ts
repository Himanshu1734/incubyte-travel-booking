import { describe, expect, it } from 'vitest';
import {
  formatDateTimeIst,
  formatDuration,
  formatInrFromPaise,
  rupeesToPaise,
} from '../src/utils/formatters.ts';

describe('INR & Date Formatting Utilities', () => {
  it('formats integer paise into en-IN INR currency with decimal precision when needed', () => {
    expect(formatInrFromPaise(75000)).toBe('₹750');
    expect(formatInrFromPaise(1250000)).toBe('₹12,500');
    expect(formatInrFromPaise(75050)).toBe('₹750.50');
    expect(formatInrFromPaise(99)).toBe('₹0.99');
  });

  it('converts rupee filter strings to integer paise safely', () => {
    expect(rupeesToPaise('750')).toBe(75000);
    expect(rupeesToPaise('750.5')).toBe(75050);
    expect(rupeesToPaise('')).toBeUndefined();
    expect(rupeesToPaise('-10')).toBeUndefined();
    expect(rupeesToPaise('abc')).toBeUndefined();
  });

  it('formats Asia/Kolkata dates and calculates durations safely', () => {
    const formatted = formatDateTimeIst('2026-12-15T06:00:00.000Z');
    expect(formatted).toContain('IST');
    expect(formatDateTimeIst('not-a-date')).toBe('Invalid date');

    expect(formatDuration('2026-12-15T06:00:00.000Z', '2026-12-15T13:30:00.000Z')).toBe('7h 30m');
    expect(formatDuration('2026-12-15T06:00:00.000Z', '2026-12-15T08:00:00.000Z')).toBe('2h 0m');
    expect(formatDuration('invalid', '2026-12-15T08:00:00.000Z')).toBe('—');
  });
});
