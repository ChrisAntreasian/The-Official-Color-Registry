import type { PageServerLoad } from './$types';
import type { ColorWithOwner } from '$lib/database.types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const page = parseInt(url.searchParams.get('page') || '1');
	const search = url.searchParams.get('search') || '';
	const sort = url.searchParams.get('sort') || 'newest';
	const limit = 24;
	const offset = (page - 1) * limit;

	let query = locals.supabase
		.from('colors')
		.select('*, users!owner_id(username)', { count: 'exact' })
		.not('owner_id', 'is', null);

	// Search by name or hex
	if (search) {
		query = query.or(`name.ilike.%${search}%,hex.ilike.%${search}%`);
	}

	// Only show named colors
	if (url.searchParams.get('named') === 'true') {
		query = query.not('name', 'is', null);
	}

	// Sorting
	switch (sort) {
		case 'newest':
			query = query.order('created_at', { ascending: false });
			break;
		case 'oldest':
			query = query.order('created_at', { ascending: true });
			break;
		case 'named':
			query = query.order('named_at', { ascending: false, nullsFirst: false });
			break;
		case 'price-high':
			query = query.order('price', { ascending: false });
			break;
		case 'price-low':
			query = query.order('price', { ascending: true });
			break;
	}

	query = query.range(offset, offset + limit - 1);

	const { data: colors, count } = await query;

	return {
		colors: (colors || []) as ColorWithOwner[],
		total: count || 0,
		page,
		limit,
		search,
		sort
	};
};
