import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import type { ColorRow, TransactionRow } from '$lib/database.types';

export const load: PageServerLoad = async ({ locals }) => {
	const { user } = await locals.safeGetSession();

	if (!user) {
		throw redirect(303, '/login');
	}

	// Get user's colors
	const { data: colors } = await locals.supabase
		.from('colors')
		.select('*')
		.eq('owner_id', user.id)
		.order('created_at', { ascending: false });

	// Get user's transactions
	const { data: transactions } = await locals.supabase
		.from('transactions')
		.select('*')
		.or(`to_user.eq.${user.id},from_user.eq.${user.id}`)
		.order('created_at', { ascending: false })
		.limit(10);

	return {
		colors: (colors || []) as ColorRow[],
		transactions: (transactions || []) as TransactionRow[]
	};
};
