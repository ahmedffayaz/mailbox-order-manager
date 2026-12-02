import { describe, expect, it } from 'vitest';
import { assertValidTransition, canTransition, InvalidOrderTransitionError } from './state-machine';

describe('order state machine', () => {
  it.each([
    ['PENDING', 'PROVISIONING'],
    ['PROVISIONING', 'ACTIVE'],
    ['PROVISIONING', 'FAILED'],
    ['FAILED', 'PENDING'],
  ] as const)('allows %s → %s', (from, to) => {
    expect(canTransition(from, to)).toBe(true);
    expect(() => assertValidTransition(from, to)).not.toThrow();
  });

  it.each([
    ['PENDING', 'ACTIVE'],
    ['PENDING', 'FAILED'],
    ['PROVISIONING', 'PENDING'],
    ['ACTIVE', 'FAILED'],
    ['ACTIVE', 'PENDING'],
    ['FAILED', 'ACTIVE'],
  ] as const)('rejects %s → %s', (from, to) => {
    expect(canTransition(from, to)).toBe(false);
    expect(() => assertValidTransition(from, to)).toThrow(InvalidOrderTransitionError);
  });
});
