import { error, redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

// Server-side admin guard for every /admin route.
// Enforcement policy:
// - No session -> redirect to /login (matches src/routes/dashboard/+page.server.ts).
// - Signed in but not admin -> throw error(403). A redirect would leak nothing
//   but 403 makes the distinction explicit and is documented here; the client
//   UI relies on this guard, never on client-side checks.
export const load: LayoutServerLoad = async ({ locals }) => {
	const { user } = await locals.safeGetSession();

	if (!user) {
		throw redirect(303, '/login');
	}

	// is_admin lives on the public.users row (see migration 20261024000001_*),
	// NOT on the auth user returned by safeGetSession.
	const { data: profile } = await locals.supabase
		.from('users')
		.select('is_admin')
		.eq('id', user.id)
		.single();

	if (!profile?.is_admin) {
		throw error(403, 'Forbidden');
	}

	return {};
};
