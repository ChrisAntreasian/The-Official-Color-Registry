import type { PageServerLoad } from './$types';
import type { ListingWithDetails } from '$lib/database.types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const page = parseInt(url.searchParams.get('page') || '1');
	const type = url.searchParams.get('type') || 'all'; // all, sale, rental
	const sort = url.searchParams.get('sort') || 'newest';
	const limit = 24;
	const offset = (page - 1) * limit;

	let query = locals.supabase
		.from('listings')
		.select(`
			*,
			color:colors!color_hex(*),
			seller:users!seller_id(id, username)
		`, { count: 'exact' });

	// Filter by type
	if (type === 'sale') {
		query = query.eq('type', 'sale');
	} else if (type === 'rental') {
		query = query.eq('type', 'rental');
	}

	// Sorting
	switch (sort) {
		case 'newest':
			query = query.order('created_at', { ascending: false });
			break;
		case 'price-low':
			query = query.order('price', { ascending: true });
			break;
		case 'price-high':
			query = query.order('price', { ascending: false });
			break;
	}

	query = query.range(offset, offset + limit - 1);

	const { data: listings, count } = await query;

	return {
		listings: (listings || []) as ListingWithDetails[],
		total: count || 0,
		page,
		limit,
		type,
		sort
	};
};
