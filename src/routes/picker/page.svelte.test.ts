import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { User } from '@supabase/supabase-js';

const { gotoMock, invalidateAllMock, pageValue } = vi.hoisted(() => ({
	gotoMock: vi.fn(),
	invalidateAllMock: vi.fn(),
	pageValue: { url: new URL('http://localhost/picker') }
}));

vi.mock('$app/navigation', () => ({
	goto: gotoMock,
	invalidateAll: invalidateAllMock
}));

vi.mock('$app/stores', () => ({
	page: {
		subscribe: (run: (value: typeof pageValue) => void) => {
			run(pageValue);
			return () => {};
		}
	}
}));

vi.mock('$app/paths', () => ({
	resolve: (path: string, params?: Record<string, string>) => {
		if (path === '/color/[hex]' && params?.hex) {
			return `/color/${params.hex}`;
		}

		if (path === '/user/[username]' && params?.username) {
			return `/user/${params.username}`;
		}

		return path;
	}
}));

import PickerPage from './+page.svelte';

function createColorLookup(color: unknown) {
	const query = {
		select: vi.fn(() => query),
		eq: vi.fn(() => query),
		single: vi.fn().mockResolvedValue({ data: color })
	};

	return query;
}

function createSupabaseMock(options: {
	lookupColor?: unknown;
	rpcResult?: { data: { success: boolean; error?: string } | null; error: Error | null };
}) {
	const colorQuery = createColorLookup(options.lookupColor ?? null);
	const rpc = vi.fn().mockResolvedValue(
		options.rpcResult ?? {
			data: { success: true },
			error: null
		}
	);

	return {
		supabase: {
			from: vi.fn(() => colorQuery),
			rpc
		},
		colorQuery,
		rpc
	};
}

describe('picker page', () => {
	beforeEach(() => {
		gotoMock.mockReset();
		invalidateAllMock.mockReset();
		pageValue.url = new URL('http://localhost/picker');
	});

	it('initializes from the color query param and shows the claim action', async () => {
		pageValue.url = new URL('http://localhost/picker?color=C0FFEE');
		const { supabase, colorQuery } = createSupabaseMock({ lookupColor: null });
		const screen = render(PickerPage, {
			data: {
				supabase: supabase as never,
				user: { id: 'user-1' } as unknown as User,
				profile: { id: 'user-1', username: 'chris', balance: 1000 } as never
			} as never
		});

		await expect.element(screen.getByText('Claim #C0FFEE for 💰 500')).toBeVisible();
		expect(colorQuery.eq).toHaveBeenCalledWith('hex', 'C0FFEE');
	});

	it('shows the owned-state message and owner link when the color is taken', async () => {
		const { supabase } = createSupabaseMock({
			lookupColor: {
				hex: 'FF5733',
				owner_id: 'user-9',
				users: [{ username: 'ownername' }]
			}
		});
		const screen = render(PickerPage, {
			data: {
				supabase: supabase as never,
				user: null,
				profile: null
			} as never
		});

		await expect.element(screen.getByText('#FF5733 is already owned')).toBeVisible();
		await expect.element(screen.getByRole('link', { name: '@ownername' })).toHaveAttribute('href', '/user/ownername');
		await expect.element(screen.getByRole('link', { name: 'View Color →' })).toHaveAttribute('href', '/color/FF5733');
	});

	it('shows the insufficient-balance state for unaffordable premium colors', async () => {
		pageValue.url = new URL('http://localhost/picker?color=C0FFEE');
		const { supabase } = createSupabaseMock({ lookupColor: null });
		const screen = render(PickerPage, {
			data: {
				supabase: supabase as never,
				user: { id: 'user-1' } as unknown as User,
				profile: { id: 'user-1', username: 'chris', balance: 100 } as never
			} as never
		});

		await expect.element(screen.getByText('Insufficient balance')).toBeVisible();
		await expect.element(screen.getByText(/You need/)).toHaveTextContent('You need 💰 500 but only have 💰 100');
	});

	it('shows a claim error and avoids navigation when the RPC reports failure', async () => {
		const { supabase, rpc } = createSupabaseMock({
			lookupColor: null,
			rpcResult: {
				data: { success: false, error: 'Insufficient balance' },
				error: null
			}
		});
		const screen = render(PickerPage, {
			data: {
				supabase: supabase as never,
				user: { id: 'user-1' } as unknown as User,
				profile: { id: 'user-1', username: 'chris', balance: 1000 } as never
			} as never
		});

		await screen.getByRole('button', { name: 'Claim #FF5733 for 💰 100' }).click();

		expect(rpc).toHaveBeenCalledWith('claim_color', {
			user_id: 'user-1',
			hex_value: 'FF5733'
		});
		await expect.element(screen.getByText('Insufficient balance')).toBeVisible();
		expect(invalidateAllMock).not.toHaveBeenCalled();
		expect(gotoMock).not.toHaveBeenCalled();
	});
});