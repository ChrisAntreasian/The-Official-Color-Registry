import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ColorPicker from './ColorPicker.svelte';

describe('ColorPicker', () => {
	it('updates the hex value and price when a valid hex is entered', async () => {
		const onchange = vi.fn();
		const screen = render(ColorPicker, {
			value: 'FF5733',
			onchange
		});

		const input = screen.getByRole('textbox', { name: 'Hex Value' });
		await input.fill('C0FFEE');

		await expect.element(input).toHaveValue('C0FFEE');
		expect(onchange).toHaveBeenLastCalledWith('C0FFEE');
		await expect.element(screen.getByText('500')).toBeVisible();
		await expect.element(screen.getByText('Premium Color')).toBeVisible();
	});

	it('does not emit onchange for invalid hex input', async () => {
		const onchange = vi.fn();
		const screen = render(ColorPicker, {
			value: 'FF5733',
			onchange
		});

		const input = screen.getByRole('textbox', { name: 'Hex Value' });
		await input.fill('ZZZZZZ');

		await expect.element(input).toHaveValue('ZZZZZZ');
		expect(onchange).not.toHaveBeenCalled();
		await expect.element(screen.getByText('💰 100')).toBeVisible();
	});
});