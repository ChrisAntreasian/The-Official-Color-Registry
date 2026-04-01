import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

const { invalidateMock, pageValue } = vi.hoisted(() => ({
	invalidateMock: vi.fn(),
	pageValue: { url: new URL('http://localhost/login?redirectTo=/picker') }
}));

vi.mock('$app/navigation', () => ({
	invalidate: invalidateMock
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
	resolve: (path: string) => path
}));

import LoginPage from './+page.svelte';

describe('login page', () => {
	beforeEach(() => {
		invalidateMock.mockReset();
		pageValue.url = new URL('http://localhost/login?redirectTo=/picker');
	});

	it('toggles into signup mode and reveals the username field', async () => {
		const screen = render(LoginPage, {
			data: {
				supabase: {
					auth: {
						signUp: vi.fn(),
						signInWithPassword: vi.fn()
					}
				}
			} as never
		});

		await screen.getByRole('button', { name: 'Sign up' }).click();

		await expect.element(screen.getByLabelText('Username')).toBeVisible();
		await expect.element(screen.getByRole('button', { name: 'Create Account' })).toBeVisible();
	});

	it('submits login credentials and shows an auth error when sign-in fails', async () => {
		const signInWithPassword = vi.fn().mockResolvedValue({ error: new Error('Invalid login') });
		const signUp = vi.fn();
		const screen = render(LoginPage, {
			data: {
				supabase: {
					auth: {
						signUp,
						signInWithPassword
					}
				}
			} as never
		});

		await screen.getByLabelText('Email').fill('chris@example.com');
		await screen.getByLabelText('Password').fill('secret123');
		await screen.getByRole('button', { name: 'Sign In' }).click();

		expect(signInWithPassword).toHaveBeenCalledWith({
			email: 'chris@example.com',
			password: 'secret123'
		});
		expect(invalidateMock).not.toHaveBeenCalled();
		await expect.element(screen.getByText('Invalid login')).toBeVisible();
		expect(signUp).not.toHaveBeenCalled();
	});

	it('submits signup credentials and surfaces the follow-up sign-in error', async () => {
		const signUp = vi.fn().mockResolvedValue({ error: null });
		const signInWithPassword = vi.fn().mockResolvedValue({ error: new Error('Email confirmation failed') });
		const screen = render(LoginPage, {
			data: {
				supabase: {
					auth: {
						signUp,
						signInWithPassword
					}
				}
			} as never
		});

		await screen.getByRole('button', { name: 'Sign up' }).click();
		await screen.getByLabelText('Username').fill('chris');
		await screen.getByLabelText('Email').fill('chris@example.com');
		await screen.getByLabelText('Password').fill('secret123');
		await screen.getByRole('button', { name: 'Create Account' }).click();

		expect(signUp).toHaveBeenCalledWith({
			email: 'chris@example.com',
			password: 'secret123',
			options: {
				data: { username: 'chris' }
			}
		});
		expect(signInWithPassword).toHaveBeenCalledWith({
			email: 'chris@example.com',
			password: 'secret123'
		});
		expect(invalidateMock).not.toHaveBeenCalled();
		await expect.element(screen.getByText('Email confirmation failed')).toBeVisible();
	});
});