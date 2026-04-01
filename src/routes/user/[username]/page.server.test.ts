import { describe, expect, it } from 'vitest';
import { load } from './+page.server';
import { createQueryBuilder, createSupabaseMock } from '$lib/test/supabase-query';

describe('user profile load', () => {
	it('throws 404 when the requested user does not exist', async () => {
		const usersQuery = createQueryBuilder({ data: null });

		await expect(
			load({
				params: { username: 'missing' },
				locals: { supabase: createSupabaseMock({ users: usersQuery }) }
			} as never)
		).rejects.toMatchObject({
			status: 404,
			body: { message: 'User not found' }
		});
	});

	it('loads the profile, colors, and derived stats for an existing user', async () => {
		const profile = {
			id: 'user-1',
			username: 'chris',
			created_at: '2026-03-01T00:00:00Z'
		};
		const colors = [
			{ hex: 'ABCDEF', owner_id: 'user-1', price: 100, created_at: '2026-03-31T00:00:00Z' },
			{ hex: 'C0FFEE', owner_id: 'user-1', price: 500, created_at: '2026-03-30T00:00:00Z' }
		];
		const usersQuery = createQueryBuilder({ data: profile });
		const colorsQuery = createQueryBuilder({ data: colors });

		const result = await load({
			params: { username: 'chris' },
			locals: {
				supabase: createSupabaseMock({
					users: usersQuery,
					colors: colorsQuery
				})
			}
		} as never);

		expect(usersQuery.select).toHaveBeenCalledWith('*');
		expect(usersQuery.eq).toHaveBeenCalledWith('username', 'chris');
		expect(usersQuery.single).toHaveBeenCalled();
		expect(colorsQuery.eq).toHaveBeenCalledWith('owner_id', 'user-1');
		expect(colorsQuery.order).toHaveBeenCalledWith('created_at', { ascending: false });
		expect(result).toEqual({
			profile,
			colors,
			stats: {
				colorCount: 2,
				totalValue: 600
			}
		});
	});

	it('returns zeroed stats when the user has no colors', async () => {
		const profile = { id: 'user-2', username: 'empty' };
		const usersQuery = createQueryBuilder({ data: profile });
		const colorsQuery = createQueryBuilder({ data: null });

		const result = await load({
			params: { username: 'empty' },
			locals: {
				supabase: createSupabaseMock({
					users: usersQuery,
					colors: colorsQuery
				})
			}
		} as never);

		expect(result).toEqual({
			profile,
			colors: [],
			stats: {
				colorCount: 0,
				totalValue: 0
			}
		});
	});
});