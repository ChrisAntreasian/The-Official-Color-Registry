import { describe, expect, it } from 'vitest';
import { load } from './+page.server';
import { createQueryBuilder, createSupabaseMock } from '$lib/test/supabase-query';

describe('market load', () => {
	it('uses default filters and newest sort', async () => {
		const listings = [{ id: 'listing-1', color_hex: 'ABCDEF', type: 'sale', price: 250 }];
		const query = createQueryBuilder({ data: listings, count: 1 });

		const result = await load({
			locals: { supabase: createSupabaseMock({ listings: query }) },
			url: new URL('http://localhost/market')
		} as never);

		expect(query.select).toHaveBeenCalled();
		expect(query.order).toHaveBeenCalledWith('created_at', { ascending: false });
		expect(query.range).toHaveBeenCalledWith(0, 23);
		expect(result).toEqual({
			listings,
			total: 1,
			page: 1,
			limit: 24,
			type: 'all',
			sort: 'newest'
		});
	});

	it('applies rental filter, price sort, and paginated offset', async () => {
		const query = createQueryBuilder({ data: [], count: 0 });

		const result = (await load({
			locals: { supabase: createSupabaseMock({ listings: query }) },
			url: new URL('http://localhost/market?page=2&type=rental&sort=price-high')
		} as never)) as { page: number; type: string; sort: string };

		expect(query.eq).toHaveBeenCalledWith('type', 'rental');
		expect(query.order).toHaveBeenCalledWith('price', { ascending: false });
		expect(query.range).toHaveBeenCalledWith(24, 47);
		expect(result.page).toBe(2);
		expect(result.type).toBe('rental');
		expect(result.sort).toBe('price-high');
	});
});