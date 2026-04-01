import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { User } from '@supabase/supabase-js';
import Header from './Header.svelte';

describe('Header', () => {
	it('shows navigation and sign-in action for anonymous users', async () => {
		const screen = render(Header, {
			user: null,
			profile: null
		});

		await expect.element(screen.getByRole('link', { name: 'Picker' })).toHaveAttribute('href', '/picker');
		await expect.element(screen.getByRole('link', { name: 'Gallery' })).toHaveAttribute('href', '/gallery');
		await expect.element(screen.getByRole('link', { name: 'Market' })).toHaveAttribute('href', '/market');
		await expect.element(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', '/login');
	});

	it('shows balance and username for signed-in users', async () => {
		const screen = render(Header, {
			user: { id: 'user-1' } as unknown as User,
			profile: {
				id: 'user-1',
				username: 'chris',
				balance: 12345
			} as never
		});

		await expect.element(screen.getByText('12,345')).toBeVisible();
		await expect.element(screen.getByRole('link', { name: '@chris' })).toHaveAttribute('href', '/dashboard');
	});
});