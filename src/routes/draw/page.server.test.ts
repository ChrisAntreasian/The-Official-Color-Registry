import { describe, expect, it, vi } from 'vitest';
import { load } from './+page.server';
import { createQueryBuilder, createSupabaseMock } from '$lib/test/supabase-query';

const colors = [
	{ hex: 'ABCDEF', owner_id: 'user-1', name: 'Sky Audit' },
	{ hex: 'FF5733', owner_id: 'user-1', name: null }
];

function signedInLocals(builders: Record<string, unknown>) {
	return {
		safeGetSession: vi.fn().mockResolvedValue({ user: { id: 'user-1' } }),
		supabase: createSupabaseMock(builders)
	};
}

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
		const colorQuery = createQueryBuilder({ data: colors });
		const sessionQuery = createQueryBuilder({ data: [] });

		const result = (await load({
			locals: signedInLocals({ colors: colorQuery, canvas_sessions: sessionQuery })
		} as never)) as { colors: unknown; canvasSession: unknown };

		expect(colorQuery.select).toHaveBeenCalledWith('*');
		expect(colorQuery.eq).toHaveBeenCalledWith('owner_id', 'user-1');
		expect(colorQuery.order).toHaveBeenCalledWith('created_at', { ascending: false });
		expect(result.colors).toEqual(colors);
	});

	it("loads the user's most recent canvas session for restoration", async () => {
		const savedSession = {
			id: 'session-1',
			name: 'My sketch',
			strokes: [{ color: 'ABCDEF', size: 8, points: [{ x: 1, y: 2 }] }],
			updated_at: '2026-12-09T10:00:00Z'
		};
		const sessionQuery = createQueryBuilder({ data: [savedSession] });

		const result = (await load({
			locals: signedInLocals({
				colors: createQueryBuilder({ data: colors }),
				canvas_sessions: sessionQuery
			})
		} as never)) as { colors: unknown; canvasSession: unknown };

		expect(sessionQuery.eq).toHaveBeenCalledWith('owner_id', 'user-1');
		expect(sessionQuery.order).toHaveBeenCalledWith('updated_at', { ascending: false });
		expect(sessionQuery.limit).toHaveBeenCalledWith(1);
		expect(result.canvasSession).toEqual(savedSession);
	});

	it('returns an empty palette and no session when the user has neither', async () => {
		const result = await load({
			locals: signedInLocals({
				colors: createQueryBuilder({ data: [] }),
				canvas_sessions: createQueryBuilder({ data: [] })
			})
		} as never);

		expect(result).toEqual({ colors: [], canvasSession: null });
	});
});
