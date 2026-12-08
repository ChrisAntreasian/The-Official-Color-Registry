import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createSupabaseMock } from '$lib/test/supabase-query';

vi.mock('$app/paths', () => ({
	resolve: (path: string) => path
}));

import DrawPage from './+page.svelte';

const ownedColors = [
	{ hex: 'ABCDEF', owner_id: 'user-1', name: 'Sky Audit' },
	{ hex: 'FF5733', owner_id: 'user-1', name: null }
];

const savedStrokes = [
	{
		color: 'ABCDEF',
		size: 8,
		points: [
			{ x: 1, y: 2 },
			{ x: 3, y: 4 }
		]
	},
	{ color: 'eraser', size: 16, points: [{ x: 5, y: 6 }] }
];

type SaveResult = {
	success: boolean;
	id?: string;
	error?: string;
	hex?: string;
	offending?: string[];
};

function renderPage(
	options: {
		colors?: typeof ownedColors;
		canvasSession?: { id: string; name: string; strokes: unknown } | null;
		rpcResult?: SaveResult;
	} = {}
) {
	const rpcResult = options.rpcResult ?? { success: true, id: 'session-new' };
	const supabase = createSupabaseMock(
		{},
		{
			rpc: { save_canvas_session: { data: rpcResult } }
		}
	);

	const screen = render(DrawPage, {
		data: {
			colors: options.colors ?? ownedColors,
			canvasSession: options.canvasSession ?? null,
			supabase
		} as never
	});

	return { screen, supabase };
}

describe('draw page', () => {
	it('selecting a swatch updates the active color', async () => {
		const { screen } = renderPage();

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
		const { screen } = renderPage({ colors: [] });

		await expect.element(screen.getByText("You don't own any colors yet")).toBeVisible();
		await expect
			.element(screen.getByRole('link', { name: 'Claim a Color' }))
			.toHaveAttribute('href', '/picker');
	});

	it('restores the most recent saved session on load', async () => {
		const { screen } = renderPage({
			canvasSession: { id: 'session-1', name: 'My sketch', strokes: savedStrokes }
		});

		const nameInput = screen.getByRole('textbox', { name: 'Session name' });
		await expect.element(nameInput).toHaveValue('My sketch');
	});

	it('saves the current strokes through the save_canvas_session RPC', async () => {
		const { screen, supabase } = renderPage({
			canvasSession: { id: 'session-1', name: 'My sketch', strokes: savedStrokes }
		});

		await screen.getByRole('button', { name: /Save drawing/i }).click();

		expect(supabase.rpc).toHaveBeenCalledWith('save_canvas_session', {
			session: { id: 'session-1', name: 'My sketch', strokes: savedStrokes }
		});
		await expect.element(screen.getByRole('status')).toHaveTextContent('Saved');
	});

	it('creates a new session when none exists yet', async () => {
		const { screen, supabase } = renderPage();

		await screen.getByRole('button', { name: /Save drawing/i }).click();

		expect(supabase.rpc).toHaveBeenCalledWith('save_canvas_session', {
			session: { id: null, name: 'Untitled', strokes: [] }
		});
		await expect.element(screen.getByRole('status')).toHaveTextContent('Saved');
	});

	it('surfaces the named-hex rejection and removes refused colors from the palette', async () => {
		const { screen } = renderPage({
			rpcResult: {
				success: false,
				error: 'You do not own #ABCDEF — remove it from your drawing before saving',
				hex: 'ABCDEF',
				offending: ['ABCDEF']
			}
		});

		await screen.getByRole('button', { name: /Save drawing/i }).click();

		await expect.element(screen.getByRole('alert')).toHaveTextContent('#ABCDEF');
		// The refused color is removed from the palette; the other one stays.
		await expect.element(screen.getByText('Your colors (1)')).toBeVisible();
		await expect
			.element(screen.getByRole('button', { name: 'Paint with FF5733' }))
			.toBeInTheDocument();
		expect(screen.container.querySelector('[aria-label="Paint with ABCDEF"]')).toBeNull();
	});
});
