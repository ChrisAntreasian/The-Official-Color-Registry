import { describe, expect, it } from 'vitest';
import { load } from './+page.server';
import { createQueryBuilder, createSupabaseMock } from '$lib/test/supabase-query';

describe('gallery load', () => {
	it('uses default pagination and newest sort', async () => {
		const colors = [{ hex: 'ABCDEF', name: 'Sky Audit', users: { username: 'chris' } }];
		const query = createQueryBuilder({ data: colors, count: 1 });

		const result = await load({
			locals: { supabase: createSupabaseMock({ colors: query }) },
			url: new URL('http://localhost/gallery')
		} as never);

		expect(query.select).toHaveBeenCalledWith('*, users!owner_id(username)', { count: 'exact' });
		expect(query.not).toHaveBeenCalledWith('owner_id', 'is', null);
		expect(query.order).toHaveBeenCalledWith('created_at', { ascending: false });
		expect(query.range).toHaveBeenCalledWith(0, 23);
		expect(result).toEqual({
			colors,
			total: 1,
			page: 1,
			limit: 24,
			search: '',
			sort: 'newest'
		});
	});

	it('applies search, named filter, custom sort, and offset pagination', async () => {
		const query = createQueryBuilder({ data: [], count: 0 });

		const result = (await load({
			locals: { supabase: createSupabaseMock({ colors: query }) },
			url: new URL('http://localhost/gallery?page=3&search=coffee&named=true&sort=price-low')
		} as never)) as { page: number; search: string; sort: string };

		expect(query.or).toHaveBeenCalledWith('name.ilike.%coffee%,hex.ilike.%coffee%');
		expect(query.not).toHaveBeenNthCalledWith(2, 'name', 'is', null);
		expect(query.order).toHaveBeenCalledWith('price', { ascending: true });
		expect(query.range).toHaveBeenCalledWith(48, 71);
		expect(result.page).toBe(3);
		expect(result.search).toBe('coffee');
		expect(result.sort).toBe('price-low');
	});
});