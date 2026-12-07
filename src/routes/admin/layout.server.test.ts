import { describe, expect, it, vi } from 'vitest';
import { load } from './+layout.server';
import { createQueryBuilder, createSupabaseMock } from '$lib/test/supabase-query';

describe('admin layout guard', () => {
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

	it('rejects signed-in non-admin users with 403', async () => {
		const profileQuery = createQueryBuilder({ data: { is_admin: false } });
		const locals = {
			safeGetSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
			supabase: createSupabaseMock({ users: profileQuery })
		};

		await expect(load({ locals } as never)).rejects.toMatchObject({
			status: 403
		});
		expect(profileQuery.select).toHaveBeenCalledWith('is_admin');
		expect(profileQuery.eq).toHaveBeenCalledWith('id', 'user-1');
	});

	it('passes through for admins', async () => {
		const profileQuery = createQueryBuilder({ data: { is_admin: true } });
		const locals = {
			safeGetSession: vi.fn().mockResolvedValue({ user: { id: 'admin-1' } }),
			supabase: createSupabaseMock({ users: profileQuery })
		};

		await expect(load({ locals } as never)).resolves.toEqual({});
	});

	it('rejects when the users row is missing', async () => {
		const profileQuery = createQueryBuilder({ data: null });
		const locals = {
			safeGetSession: vi.fn().mockResolvedValue({ user: { id: 'ghost-1' } }),
			supabase: createSupabaseMock({ users: profileQuery })
		};

		await expect(load({ locals } as never)).rejects.toMatchObject({
			status: 403
		});
	});
});
