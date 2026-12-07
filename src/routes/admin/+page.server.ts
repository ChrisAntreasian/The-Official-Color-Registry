import type { PageServerLoad } from './$types';

// Placeholder load so the ported admin page renders before real data exists.
// Real admin data (fine/reward forms, audit log listing) arrives in ticket 004.
export const load: PageServerLoad = async () => {
	return {
		adminUsers: [],
		auditLog: []
	};
};
