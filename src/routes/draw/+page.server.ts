import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { CanvasSessionRow, ColorRow } from '$lib/database.types';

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

	// Most recent saved canvas session (minimal persistence — ticket 008).
	const { data: sessions } = await locals.supabase
		.from('canvas_sessions')
		.select('id, name, strokes, updated_at')
		.eq('owner_id', user.id)
		.order('updated_at', { ascending: false })
		.limit(1);

	return {
		colors: (colors || []) as ColorRow[],
		// Named canvasSession because `session` is already taken by the auth
		// session in the layout's PageData.
		canvasSession: (sessions && sessions[0]) || (null as CanvasSessionRow | null)
	};
};
