/**
 * Color utility functions
 */

/**
 * Validate a hex color string
 */
export function isValidHex(hex: string): boolean {
	const clean = hex.replace('#', '');
	return /^[0-9A-Fa-f]{6}$/.test(clean);
}

/**
 * Normalize a hex color (uppercase, no hash)
 */
export function normalizeHex(hex: string): string {
	return hex.replace('#', '').toUpperCase();
}

/**
 * Format hex for display (with hash, uppercase)
 */
export function formatHex(hex: string): string {
	return `#${normalizeHex(hex)}`;
}

/**
 * Convert hex to RGB
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
	const clean = normalizeHex(hex);
	const num = parseInt(clean, 16);
	return {
		r: (num >> 16) & 255,
		g: (num >> 8) & 255,
		b: num & 255
	};
}

/**
 * Convert RGB to hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
	return ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
}

/**
 * Convert hex to HSL
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
	const { r, g, b } = hexToRgb(hex);
	const rNorm = r / 255;
	const gNorm = g / 255;
	const bNorm = b / 255;

	const max = Math.max(rNorm, gNorm, bNorm);
	const min = Math.min(rNorm, gNorm, bNorm);
	const l = (max + min) / 2;

	let h = 0;
	let s = 0;

	if (max !== min) {
		const d = max - min;
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

		switch (max) {
			case rNorm:
				h = ((gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0)) / 6;
				break;
			case gNorm:
				h = ((bNorm - rNorm) / d + 2) / 6;
				break;
			case bNorm:
				h = ((rNorm - gNorm) / d + 4) / 6;
				break;
		}
	}

	return {
		h: Math.round(h * 360),
		s: Math.round(s * 100),
		l: Math.round(l * 100)
	};
}

/**
 * Get contrasting text color (black or white) for a background
 */
export function getContrastColor(hex: string): 'black' | 'white' {
	const { r, g, b } = hexToRgb(hex);
	// Using relative luminance formula
	const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
	return luminance > 0.5 ? 'black' : 'white';
}

/**
 * Generate a random hex color
 */
export function randomHex(): string {
	return Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0').toUpperCase();
}
