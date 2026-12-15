import { describe, expect, it } from 'vitest';
import { computeEventStatus, getTodayInIndiaTZ } from '../src/modules/public/publicContext.js';

describe('computeEventStatus (Asia/Kolkata dates)', () => {
  const today = '2026-12-15';

  it('marks a future event as upcoming', () => {
    expect(computeEventStatus('2026-12-16', '', today)).toBe('upcoming');
    expect(computeEventStatus('2027-01-01', '', today)).toBe('upcoming');
  });

  it('marks a past event as completed', () => {
    expect(computeEventStatus('2026-12-14', '', today)).toBe('completed');
    expect(computeEventStatus('2026-01-01', '', today)).toBe('completed');
  });

  it('marks an event dated today as ongoing', () => {
    expect(computeEventStatus('2026-12-15', '', today)).toBe('ongoing');
  });

  it('handles multi-day events through their end date', () => {
    expect(computeEventStatus('2026-12-10', '2026-12-20', today)).toBe('ongoing');
    expect(computeEventStatus('2026-12-20', '2026-12-25', today)).toBe('upcoming');
    expect(computeEventStatus('2026-12-01', '2026-12-10', today)).toBe('completed');
  });

  it('defaults missing dates to upcoming', () => {
    expect(computeEventStatus('', '', today)).toBe('upcoming');
  });

  it('returns today in Asia/Kolkata as YYYY-MM-DD', () => {
    expect(getTodayInIndiaTZ()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
