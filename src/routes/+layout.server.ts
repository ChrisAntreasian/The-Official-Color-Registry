import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const { session, user } = await locals.safeGetSession();
	
	let profile = null;
	
	if (user) {
		const { data } = await locals.supabase
			.from('users')
			.select('id, username, balance')
			.eq('id', user.id)
			.single();
		
		profile = data;
	}

	return {
		session,
		user,
		profile
	};
};
