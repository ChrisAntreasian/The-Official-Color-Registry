import { describe, expect, it, vi } from 'vitest';
import { load } from './+page.server';
import { createQueryBuilder, createSupabaseMock } from '$lib/test/supabase-query';

describe('draw load', () => {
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

	it('loads only the signed-in user-owned colors', async () => {
		const colors = [
			{ hex: 'ABCDEF', owner_id: 'user-1', name: 'Sky Audit' },
			{ hex: 'FF5733', owner_id: 'user-1', name: null }
		];
		const colorQuery = createQueryBuilder({ data: colors });

		const locals = {
			safeGetSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
			supabase: createSupabaseMock({ colors: colorQuery })
		};

		const result = await load({ locals } as never);

		expect(colorQuery.select).toHaveBeenCalledWith('*');
		expect(colorQuery.eq).toHaveBeenCalledWith('owner_id', 'user-1');
		expect(colorQuery.order).toHaveBeenCalledWith('created_at', { ascending: false });
		expect(result).toEqual({ colors });
	});

	it('returns an empty palette (not an error) when the user owns no colors', async () => {
		const locals = {
			safeGetSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
			supabase: createSupabaseMock({ colors: createQueryBuilder({ data: [] }) })
		};

		const result = await load({ locals } as never);

		expect(result).toEqual({ colors: [] });
	});
});
