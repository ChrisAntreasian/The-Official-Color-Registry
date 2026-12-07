import { describe, it, expect } from 'vitest';
import { calculateBadgeEconomicEffect } from './admin';

describe('calculateBadgeEconomicEffect', () => {
	describe('positive badges', () => {
		it('returns the correct positive value for each known positive badge', () => {
			expect(calculateBadgeEconomicEffect('Moderator')).toBe(50);
			expect(calculateBadgeEconomicEffect('Advocate')).toBe(75);
			expect(calculateBadgeEconomicEffect('Community Member')).toBe(25);
			expect(calculateBadgeEconomicEffect('Early Adopter')).toBe(30);
			expect(calculateBadgeEconomicEffect('Bug Reporter')).toBe(40);
		});

		it('never returns a negative number for positive badges (regression: sign bug)', () => {
			// Before ticket 001 this returned -50 for 'Moderator'.
			expect(calculateBadgeEconomicEffect('Moderator')).toBeGreaterThan(0);
			expect(calculateBadgeEconomicEffect('Advocate')).toBeGreaterThan(0);
			expect(calculateBadgeEconomicEffect('Community Member')).toBeGreaterThan(0);
			expect(calculateBadgeEconomicEffect('Early Adopter')).toBeGreaterThan(0);
			expect(calculateBadgeEconomicEffect('Bug Reporter')).toBeGreaterThan(0);
		});
	});

	describe('negative badges', () => {
		it('returns the correct negative value for each known negative badge', () => {
			expect(calculateBadgeEconomicEffect('Bad Actor')).toBe(-100);
			expect(calculateBadgeEconomicEffect('Harasser')).toBe(-150);
			expect(calculateBadgeEconomicEffect('Spammer')).toBe(-75);
			expect(calculateBadgeEconomicEffect('Scammer')).toBe(-200);
		});

		it('never returns a positive number for negative badges', () => {
			expect(calculateBadgeEconomicEffect('Bad Actor')).toBeLessThan(0);
			expect(calculateBadgeEconomicEffect('Harasser')).toBeLessThan(0);
			expect(calculateBadgeEconomicEffect('Spammer')).toBeLessThan(0);
			expect(calculateBadgeEconomicEffect('Scammer')).toBeLessThan(0);
		});
	});

	describe('unknown badges', () => {
		it('falls back to 0 (documented: unknown badges have no economic effect)', () => {
			expect(calculateBadgeEconomicEffect('Nonexistent Badge')).toBe(0);
			expect(calculateBadgeEconomicEffect('')).toBe(0);
			expect(calculateBadgeEconomicEffect('moderator')).toBe(0); // exact match only
		});
	});

	describe('badge_type handling', () => {
		it('derives the effect from the badge name alone (badge_type param dropped in ticket 001)', () => {
			// The effect is fully determined by badge_name; there is no badge_type
			// parameter anymore. These calls pass a single argument by design.
			expect(calculateBadgeEconomicEffect.length).toBe(1);
			expect(calculateBadgeEconomicEffect('Spammer')).toBe(-75);
			expect(calculateBadgeEconomicEffect('Moderator')).toBe(50);
		});
	});
});
