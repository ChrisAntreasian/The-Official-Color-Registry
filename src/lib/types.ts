// Type definitions for The Official Color Registry

export interface User {
	id: string;
	email: string;
	username: string;
	balance: number;
	created_at: string;
	updated_at: string;
}

export interface Color {
	hex: string;
	owner_id: string | null;
	name: string | null;
	is_rented: boolean;
	rental_expires: string | null;
	price: number;
	for_sale: boolean;
	is_premium: boolean;
	created_at: string;
	named_at: string | null;
}

export interface ColorWithOwner extends Color {
	owner?: Pick<User, 'id' | 'username'> | null;
}

export type TransactionType = 'claim' | 'buy' | 'sell' | 'rent';

export interface Transaction {
	id: string;
	color_hex: string;
	from_user: string | null;
	to_user: string;
	price: number;
	type: TransactionType;
	created_at: string;
}

export type ListingType = 'sale' | 'rental';

export interface Listing {
	id: string;
	color_hex: string;
	seller_id: string;
	price: number;
	type: ListingType;
	created_at: string;
	expires_at: string | null;
}

export interface ListingWithColor extends Listing {
	color: Color;
	seller: Pick<User, 'id' | 'username'>;
}

// Utility types
export type HexColor = `#${string}`;

export interface ColorPickerValue {
	hex: string;
	rgb: { r: number; g: number; b: number };
	hsl: { h: number; s: number; l: number };
}

// API response types
export interface ApiResponse<T> {
	data: T | null;
	error: string | null;
}
