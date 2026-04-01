import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { ColorWithOwner, TransactionWithUsers, ListingRow } from '$lib/database.types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const hex = params.hex.toUpperCase();

	// Validate hex format
	if (!/^[0-9A-F]{6}$/.test(hex)) {
		throw error(400, 'Invalid color hex');
	}

	// Get color data
	const { data: color } = await locals.supabase
		.from('colors')
		.select('*, users!owner_id(id, username)')
		.eq('hex', hex)
		.single();

	// Get transaction history for this color
	const { data: transactions } = await locals.supabase
		.from('transactions')
		.select('*, to_user_profile:users!to_user(username), from_user_profile:users!from_user(username)')
		.eq('color_hex', hex)
		.order('created_at', { ascending: false })
		.limit(10);

	// Check if color is listed for sale
	const { data: listing } = await locals.supabase
		.from('listings')
		.select('*')
		.eq('color_hex', hex)
		.single();

	return {
		hex,
		color: color as ColorWithOwner | null,
		transactions: (transactions || []) as TransactionWithUsers[],
		listing: listing as ListingRow | null
	};
};
