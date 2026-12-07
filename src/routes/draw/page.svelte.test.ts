import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

vi.mock('$app/paths', () => ({
	resolve: (path: string) => path
}));

import DrawPage from './+page.svelte';

const ownedColors = [
	{ hex: 'ABCDEF', owner_id: 'user-1', name: 'Sky Audit' },
	{ hex: 'FF5733', owner_id: 'user-1', name: null }
];

describe('draw page', () => {
	it('selecting a swatch updates the active color', async () => {
		const screen = render(DrawPage, {
			data: { colors: ownedColors } as never
		});

		const firstSwatch = screen.getByRole('button', { name: 'Paint with ABCDEF' });
		const secondSwatch = screen.getByRole('button', { name: 'Paint with FF5733' });

		// First owned color is active by default.
		await expect.element(firstSwatch).toHaveAttribute('aria-pressed', 'true');

		await secondSwatch.click();

		await expect.element(secondSwatch).toHaveAttribute('aria-pressed', 'true');
		await expect.element(firstSwatch).toHaveAttribute('aria-pressed', 'false');
		await expect.element(screen.getByText('#FF5733')).toBeVisible();
	});

	it('shows the empty-palette state when the user owns no colors', async () => {
		const screen = render(DrawPage, {
			data: { colors: [] } as never
		});

		await expect.element(screen.getByText("You don't own any colors yet")).toBeVisible();
		await expect
			.element(screen.getByRole('link', { name: 'Claim a Color' }))
			.toHaveAttribute('href', '/picker');
	});
});
