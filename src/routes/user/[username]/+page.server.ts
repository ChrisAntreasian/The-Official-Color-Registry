import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { ColorRow, UserRow } from '$lib/database.types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const { username } = params;

	// Get user profile
	const { data: profile } = await locals.supabase
		.from('users')
		.select('*')
		.eq('username', username)
		.single();

	if (!profile) {
		throw error(404, 'User not found');
	}

	// Get user's colors
	const { data: colors } = await locals.supabase
		.from('colors')
		.select('*')
		.eq('owner_id', (profile as UserRow).id)
		.order('created_at', { ascending: false });

	// Get color count
	const colorCount = colors?.length || 0;

	// Calculate total value of colors
	const totalValue = colors?.reduce((sum, c) => sum + (c as ColorRow).price, 0) || 0;

	return {
		profile: profile as UserRow,
		colors: (colors || []) as ColorRow[],
		stats: {
			colorCount,
			totalValue
		}
	};
};
