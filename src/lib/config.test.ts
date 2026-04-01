import { describe, it, expect } from 'vitest';
import {
	getColorPrice,
	isRepeatingPattern,
	BASE_COLOR_PRICE,
	PREMIUM_PRICES
} from './config';

describe('isRepeatingPattern', () => {
	it('detects AABBCC pattern', () => {
		expect(isRepeatingPattern('AABBCC')).toBe(true);
		expect(isRepeatingPattern('112233')).toBe(true);
		expect(isRepeatingPattern('DDEEFF')).toBe(true);
		expect(isRepeatingPattern('000000')).toBe(true); // Also matches
	});

	it('detects ABABAB pattern', () => {
		expect(isRepeatingPattern('ABABAB')).toBe(true);
		expect(isRepeatingPattern('121212')).toBe(true);
		expect(isRepeatingPattern('CDCDCD')).toBe(true);
	});

	it('rejects non-repeating patterns', () => {
		expect(isRepeatingPattern('123456')).toBe(false);
		expect(isRepeatingPattern('ABCDEF')).toBe(false);
		expect(isRepeatingPattern('FF5733')).toBe(false);
	});

	it('is case-insensitive', () => {
		expect(isRepeatingPattern('aabbcc')).toBe(true);
		expect(isRepeatingPattern('AaBbCc')).toBe(true); // Uppercased becomes AABBCC
	});
});

describe('getColorPrice', () => {
	describe('premium explicit colors', () => {
		it('prices black at BLACK_WHITE price', () => {
			expect(getColorPrice('000000')).toBe(PREMIUM_PRICES.BLACK_WHITE);
			expect(getColorPrice('#000000')).toBe(PREMIUM_PRICES.BLACK_WHITE);
		});

		it('prices white at BLACK_WHITE price', () => {
			expect(getColorPrice('FFFFFF')).toBe(PREMIUM_PRICES.BLACK_WHITE);
		});

		it('prices primary colors at PRIMARY price', () => {
			expect(getColorPrice('FF0000')).toBe(PREMIUM_PRICES.PRIMARY); // Red
			expect(getColorPrice('00FF00')).toBe(PREMIUM_PRICES.PRIMARY); // Green
			expect(getColorPrice('0000FF')).toBe(PREMIUM_PRICES.PRIMARY); // Blue
		});

		it('prices secondary colors at SECONDARY price', () => {
			expect(getColorPrice('FFFF00')).toBe(PREMIUM_PRICES.SECONDARY); // Yellow
			expect(getColorPrice('FF00FF')).toBe(PREMIUM_PRICES.SECONDARY); // Magenta
			expect(getColorPrice('00FFFF')).toBe(PREMIUM_PRICES.SECONDARY); // Cyan
		});

		it('prices sequential patterns at SEQUENTIAL price', () => {
			expect(getColorPrice('123456')).toBe(PREMIUM_PRICES.SEQUENTIAL);
			expect(getColorPrice('ABCDEF')).toBe(PREMIUM_PRICES.SEQUENTIAL);
		});

		it('prices memorable colors at MEMORABLE price', () => {
			expect(getColorPrice('C0FFEE')).toBe(PREMIUM_PRICES.MEMORABLE);
			expect(getColorPrice('BADA55')).toBe(PREMIUM_PRICES.MEMORABLE);
		});
	});

	describe('repeating pattern colors', () => {
		it('prices AABBCC patterns at REPEATING price', () => {
			expect(getColorPrice('AABBCC')).toBe(PREMIUM_PRICES.REPEATING);
			expect(getColorPrice('112233')).toBe(PREMIUM_PRICES.REPEATING);
		});

		it('prices ABABAB patterns at REPEATING price', () => {
			expect(getColorPrice('ABABAB')).toBe(PREMIUM_PRICES.REPEATING);
			expect(getColorPrice('CDCDCD')).toBe(PREMIUM_PRICES.REPEATING);
		});
	});

	describe('regular colors', () => {
		it('prices normal colors at BASE_COLOR_PRICE', () => {
			expect(getColorPrice('FF5733')).toBe(BASE_COLOR_PRICE);
			expect(getColorPrice('3498DB')).toBe(BASE_COLOR_PRICE);
			expect(getColorPrice('9B59B6')).toBe(BASE_COLOR_PRICE);
		});
	});

	describe('input handling', () => {
		it('handles # prefix', () => {
			expect(getColorPrice('#FF0000')).toBe(PREMIUM_PRICES.PRIMARY);
			expect(getColorPrice('#FF5733')).toBe(BASE_COLOR_PRICE);
		});

		it('is case-insensitive', () => {
			expect(getColorPrice('ff0000')).toBe(PREMIUM_PRICES.PRIMARY);
			expect(getColorPrice('c0ffee')).toBe(PREMIUM_PRICES.MEMORABLE);
		});
	});
});

describe('pricing constants', () => {
	it('has correct hierarchy (higher = more expensive)', () => {
		expect(PREMIUM_PRICES.BLACK_WHITE).toBeGreaterThan(PREMIUM_PRICES.PRIMARY);
		expect(PREMIUM_PRICES.PRIMARY).toBeGreaterThan(PREMIUM_PRICES.SECONDARY);
		expect(PREMIUM_PRICES.SECONDARY).toBeGreaterThanOrEqual(PREMIUM_PRICES.MEMORABLE);
		expect(PREMIUM_PRICES.REPEATING).toBeLessThan(PREMIUM_PRICES.SECONDARY);
		expect(BASE_COLOR_PRICE).toBeLessThan(PREMIUM_PRICES.REPEATING);
	});

	it('has base price of 100', () => {
		expect(BASE_COLOR_PRICE).toBe(100);
	});
});
