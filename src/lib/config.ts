// App configuration constants

export const APP_NAME = 'The Official Color Registry';

// Economy settings
export const STARTING_BALANCE = 1000;
export const BASE_COLOR_PRICE = 100;
export const RENTAL_DURATION_MINUTES = 30;
export const RENTAL_PRICE = 15;

// Premium color prices
export const PREMIUM_PRICES = {
	BLACK_WHITE: 1000,      // #000000, #FFFFFF
	PRIMARY: 750,           // #FF0000, #00FF00, #0000FF
	SECONDARY: 500,         // #FFFF00, #FF00FF, #00FFFF
	SEQUENTIAL: 500,        // #123456, #ABCDEF
	MEMORABLE: 500,         // #C0FFEE, #BADA55, #DECADE
	REPEATING: 300          // #AABBCC, #112233
} as const;

// Content settings
export const MAX_COLOR_NAME_LENGTH = 100;

// Premium color patterns
export const PREMIUM_COLORS: Record<string, number> = {
	// Black & White
	'000000': PREMIUM_PRICES.BLACK_WHITE,
	'FFFFFF': PREMIUM_PRICES.BLACK_WHITE,
	
	// Primary colors
	'FF0000': PREMIUM_PRICES.PRIMARY,
	'00FF00': PREMIUM_PRICES.PRIMARY,
	'0000FF': PREMIUM_PRICES.PRIMARY,
	
	// Secondary colors
	'FFFF00': PREMIUM_PRICES.SECONDARY,
	'FF00FF': PREMIUM_PRICES.SECONDARY,
	'00FFFF': PREMIUM_PRICES.SECONDARY,
	
	// Sequential patterns
	'123456': PREMIUM_PRICES.SEQUENTIAL,
	'ABCDEF': PREMIUM_PRICES.SEQUENTIAL,
	'654321': PREMIUM_PRICES.SEQUENTIAL,
	'FEDCBA': PREMIUM_PRICES.SEQUENTIAL,
	
	// Memorable/fun
	'C0FFEE': PREMIUM_PRICES.MEMORABLE,
	'BADA55': PREMIUM_PRICES.MEMORABLE,
	'DECADE': PREMIUM_PRICES.MEMORABLE,
	'BEEFED': PREMIUM_PRICES.MEMORABLE,
	'FACADE': PREMIUM_PRICES.MEMORABLE,
	'DEFACE': PREMIUM_PRICES.MEMORABLE,
};

/**
 * Check if a hex color is a repeating pattern (e.g., AABBCC, 112233)
 */
export function isRepeatingPattern(hex: string): boolean {
	const h = hex.toUpperCase();
	// AABBCC pattern
	if (h[0] === h[1] && h[2] === h[3] && h[4] === h[5]) {
		return true;
	}
	// ABABAB pattern
	if (h[0] === h[2] && h[2] === h[4] && h[1] === h[3] && h[3] === h[5]) {
		return true;
	}
	return false;
}

/**
 * Get the price for a color hex value
 */
export function getColorPrice(hex: string): number {
	const normalized = hex.replace('#', '').toUpperCase();
	
	// Check explicit premium colors first
	if (PREMIUM_COLORS[normalized]) {
		return PREMIUM_COLORS[normalized];
	}
	
	// Check for repeating patterns
	if (isRepeatingPattern(normalized)) {
		return PREMIUM_PRICES.REPEATING;
	}
	
	return BASE_COLOR_PRICE;
}
