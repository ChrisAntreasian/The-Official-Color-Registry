import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { ColorRow } from '$lib/database.types';

export const load: PageServerLoad = async ({ locals }) => {
	const { user } = await locals.safeGetSession();

	if (!user) {
		throw redirect(303, '/login');
	}

	// Ownership model: users own colors via colors.owner_id (no user_colors table).
	const { data: colors } = await locals.supabase
		.from('colors')
		.select('*')
		.eq('owner_id', user.id)
		.order('created_at', { ascending: false });

	return {
		colors: (colors || []) as ColorRow[]
	};
};
