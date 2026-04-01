import { describe, expect, it, vi } from 'vitest';
import { load } from './+page.server';
import { createQueryBuilder, createSupabaseMock } from '$lib/test/supabase-query';

describe('dashboard load', () => {
	it('redirects anonymous users to login', async () => {
		const locals = {
			safeGetSession: vi.fn().mockResolvedValue({ user: null }),
			supabase: createSupabaseMock({})
		};

		await expect(load({ locals } as never)).rejects.toMatchObject({
			status: 303,
			location: '/login'
		});
	});

	it('loads colors and transactions for the signed-in user', async () => {
		const colors = [{ hex: 'ABCDEF', owner_id: 'user-1', name: 'Sky Audit' }];
		const transactions = [{ id: 'tx-1', color_hex: 'ABCDEF', type: 'claim', price: 100, created_at: '2026-03-31T00:00:00Z' }];
		const colorQuery = createQueryBuilder({ data: colors });
		const transactionQuery = createQueryBuilder({ data: transactions });

		const locals = {
			safeGetSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
			supabase: createSupabaseMock({
				colors: colorQuery,
				transactions: transactionQuery
			})
		};

		const result = await load({ locals } as never);

		expect(colorQuery.select).toHaveBeenCalledWith('*');
		expect(colorQuery.eq).toHaveBeenCalledWith('owner_id', 'user-1');
		expect(colorQuery.order).toHaveBeenCalledWith('created_at', { ascending: false });
		expect(transactionQuery.select).toHaveBeenCalledWith('*');
		expect(transactionQuery.or).toHaveBeenCalledWith('to_user.eq.user-1,from_user.eq.user-1');
		expect(transactionQuery.order).toHaveBeenCalledWith('created_at', { ascending: false });
		expect(transactionQuery.limit).toHaveBeenCalledWith(10);
		expect(result).toEqual({ colors, transactions });
	});
});