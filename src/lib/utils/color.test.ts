import { describe, it, expect } from 'vitest';
import {
	isValidHex,
	normalizeHex,
	formatHex,
	hexToRgb,
	rgbToHex,
	hexToHsl,
	getContrastColor,
	randomHex
} from './color';

describe('isValidHex', () => {
	it('validates correct 6-character hex', () => {
		expect(isValidHex('FF5733')).toBe(true);
		expect(isValidHex('000000')).toBe(true);
		expect(isValidHex('FFFFFF')).toBe(true);
		expect(isValidHex('aabbcc')).toBe(true);
	});

	it('validates hex with # prefix', () => {
		expect(isValidHex('#FF5733')).toBe(true);
		expect(isValidHex('#000000')).toBe(true);
	});

	it('rejects invalid hex values', () => {
		expect(isValidHex('GG5733')).toBe(false);
		expect(isValidHex('FF573')).toBe(false);
		expect(isValidHex('FF57334')).toBe(false);
		expect(isValidHex('')).toBe(false);
		expect(isValidHex('red')).toBe(false);
	});
});

describe('normalizeHex', () => {
	it('removes # prefix', () => {
		expect(normalizeHex('#FF5733')).toBe('FF5733');
	});

	it('converts to uppercase', () => {
		expect(normalizeHex('ff5733')).toBe('FF5733');
		expect(normalizeHex('#aabbcc')).toBe('AABBCC');
	});

	it('handles already normalized values', () => {
		expect(normalizeHex('FF5733')).toBe('FF5733');
	});
});

describe('formatHex', () => {
	it('adds # prefix', () => {
		expect(formatHex('FF5733')).toBe('#FF5733');
	});

	it('handles existing # prefix', () => {
		expect(formatHex('#FF5733')).toBe('#FF5733');
	});

	it('uppercases the result', () => {
		expect(formatHex('ff5733')).toBe('#FF5733');
	});
});

describe('hexToRgb', () => {
	it('converts pure red', () => {
		expect(hexToRgb('FF0000')).toEqual({ r: 255, g: 0, b: 0 });
	});

	it('converts pure green', () => {
		expect(hexToRgb('00FF00')).toEqual({ r: 0, g: 255, b: 0 });
	});

	it('converts pure blue', () => {
		expect(hexToRgb('0000FF')).toEqual({ r: 0, g: 0, b: 255 });
	});

	it('converts black', () => {
		expect(hexToRgb('000000')).toEqual({ r: 0, g: 0, b: 0 });
	});

	it('converts white', () => {
		expect(hexToRgb('FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
	});

	it('converts mixed color', () => {
		expect(hexToRgb('FF5733')).toEqual({ r: 255, g: 87, b: 51 });
	});

	it('handles lowercase input', () => {
		expect(hexToRgb('ff5733')).toEqual({ r: 255, g: 87, b: 51 });
	});

	it('handles # prefix', () => {
		expect(hexToRgb('#FF5733')).toEqual({ r: 255, g: 87, b: 51 });
	});
});

describe('rgbToHex', () => {
	it('converts pure red', () => {
		expect(rgbToHex(255, 0, 0)).toBe('FF0000');
	});

	it('converts pure green', () => {
		expect(rgbToHex(0, 255, 0)).toBe('00FF00');
	});

	it('converts pure blue', () => {
		expect(rgbToHex(0, 0, 255)).toBe('0000FF');
	});

	it('converts black', () => {
		expect(rgbToHex(0, 0, 0)).toBe('000000');
	});

	it('converts white', () => {
		expect(rgbToHex(255, 255, 255)).toBe('FFFFFF');
	});

	it('converts mixed color', () => {
		expect(rgbToHex(255, 87, 51)).toBe('FF5733');
	});
});

describe('hexToHsl', () => {
	it('converts pure red', () => {
		const hsl = hexToHsl('FF0000');
		expect(hsl.h).toBe(0);
		expect(hsl.s).toBe(100);
		expect(hsl.l).toBe(50);
	});

	it('converts pure green', () => {
		const hsl = hexToHsl('00FF00');
		expect(hsl.h).toBe(120);
		expect(hsl.s).toBe(100);
		expect(hsl.l).toBe(50);
	});

	it('converts pure blue', () => {
		const hsl = hexToHsl('0000FF');
		expect(hsl.h).toBe(240);
		expect(hsl.s).toBe(100);
		expect(hsl.l).toBe(50);
	});

	it('converts black', () => {
		const hsl = hexToHsl('000000');
		expect(hsl.l).toBe(0);
	});

	it('converts white', () => {
		const hsl = hexToHsl('FFFFFF');
		expect(hsl.l).toBe(100);
	});

	it('converts gray (no saturation)', () => {
		const hsl = hexToHsl('808080');
		expect(hsl.s).toBe(0);
		expect(hsl.l).toBeCloseTo(50, 0);
	});
});

describe('getContrastColor', () => {
	it('returns black for white background', () => {
		expect(getContrastColor('FFFFFF')).toBe('black');
	});

	it('returns white for black background', () => {
		expect(getContrastColor('000000')).toBe('white');
	});

	it('returns black for yellow (bright) background', () => {
		expect(getContrastColor('FFFF00')).toBe('black');
	});

	it('returns white for dark blue background', () => {
		expect(getContrastColor('000080')).toBe('white');
	});

	it('returns black for light gray', () => {
		expect(getContrastColor('CCCCCC')).toBe('black');
	});

	it('returns white for dark gray', () => {
		expect(getContrastColor('333333')).toBe('white');
	});
});

describe('randomHex', () => {
	it('returns a 6-character string', () => {
		const hex = randomHex();
		expect(hex).toHaveLength(6);
	});

	it('returns uppercase hex characters', () => {
		const hex = randomHex();
		expect(hex).toMatch(/^[0-9A-F]{6}$/);
	});

	it('returns valid hex values', () => {
		// Run multiple times to increase confidence
		for (let i = 0; i < 10; i++) {
			const hex = randomHex();
			expect(isValidHex(hex)).toBe(true);
		}
	});

	it('generates different values (statistical test)', () => {
		const values = new Set<string>();
		for (let i = 0; i < 100; i++) {
			values.add(randomHex());
		}
		// Should have at least 90 unique values out of 100
		expect(values.size).toBeGreaterThan(90);
	});
});
