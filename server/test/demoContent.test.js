import { describe, expect, it, vi } from 'vitest';
import { associationHasDemoContent } from '../src/shared/accessGuards.js';

function stubModel(count) {
  return { countDocuments: vi.fn(async () => count) };
}

describe('associationHasDemoContent', () => {
  it('returns true when any model has demo records for the association', async () => {
    const clean = stubModel(0);
    const withDemo = stubModel(3);
    const neverReached = stubModel(0);

    await expect(associationHasDemoContent([clean, withDemo, neverReached], 'assoc-1')).resolves.toBe(true);
    expect(withDemo.countDocuments).toHaveBeenCalledWith({ associationId: 'assoc-1', isDemo: true });
    expect(neverReached.countDocuments).not.toHaveBeenCalled();
  });

  it('returns false when no demo records exist', async () => {
    await expect(associationHasDemoContent([stubModel(0), stubModel(0)], 'assoc-1')).resolves.toBe(false);
  });

  it('returns false for an empty model list', async () => {
    await expect(associationHasDemoContent([], 'assoc-1')).resolves.toBe(false);
  });
});
