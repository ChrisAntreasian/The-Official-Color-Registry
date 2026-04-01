import { describe, expect, it } from 'vitest';
import { load } from './+page.server';
import { createQueryBuilder, createSupabaseMock } from '$lib/test/supabase-query';

describe('color detail load', () => {
	it('rejects invalid hex values', async () => {
		const locals = { supabase: createSupabaseMock({}) };

		await expect(load({ params: { hex: 'oops' }, locals } as never)).rejects.toMatchObject({
			status: 400,
			body: { message: 'Invalid color hex' }
		});
	});

	it('loads color details, transactions, and listing for a valid hex', async () => {
		const color = { hex: 'ABCDEF', owner_id: 'user-1', users: { id: 'user-1', username: 'chris' } };
		const transactions = [
			{
				id: 'tx-1',
				color_hex: 'ABCDEF',
				price: 100,
				type: 'claim',
				created_at: '2026-03-31T00:00:00Z',
				to_user_profile: { username: 'chris' },
				from_user_profile: null
			}
		];
		const listing = { id: 'listing-1', color_hex: 'ABCDEF', price: 400 };
		const colorQuery = createQueryBuilder({ data: color });
		const transactionsQuery = createQueryBuilder({ data: transactions });
		const listingsQuery = createQueryBuilder({ data: listing });

		const result = await load({
			params: { hex: 'abcdef' },
			locals: {
				supabase: createSupabaseMock({
					colors: colorQuery,
					transactions: transactionsQuery,
					listings: listingsQuery
				})
			}
		} as never);

		expect(colorQuery.select).toHaveBeenCalledWith('*, users!owner_id(id, username)');
		expect(colorQuery.eq).toHaveBeenCalledWith('hex', 'ABCDEF');
		expect(colorQuery.single).toHaveBeenCalled();
		expect(transactionsQuery.eq).toHaveBeenCalledWith('color_hex', 'ABCDEF');
		expect(transactionsQuery.order).toHaveBeenCalledWith('created_at', { ascending: false });
		expect(transactionsQuery.limit).toHaveBeenCalledWith(10);
		expect(listingsQuery.eq).toHaveBeenCalledWith('color_hex', 'ABCDEF');
		expect(listingsQuery.single).toHaveBeenCalled();
		expect(result).toEqual({
			hex: 'ABCDEF',
			color,
			transactions,
			listing
		});
	});

	it('returns null color and listing with empty transaction history when records are missing', async () => {
		const colorQuery = createQueryBuilder({ data: null });
		const transactionsQuery = createQueryBuilder({ data: null });
		const listingsQuery = createQueryBuilder({ data: null });

		const result = await load({
			params: { hex: '123456' },
			locals: {
				supabase: createSupabaseMock({
					colors: colorQuery,
					transactions: transactionsQuery,
					listings: listingsQuery
				})
			}
		} as never);

		expect(result).toEqual({
			hex: '123456',
			color: null,
			transactions: [],
			listing: null
		});
	});
});