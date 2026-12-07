<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import type { ColorRow } from '$lib/database.types';

	let { data } = $props();

	const CANVAS_WIDTH = 960;
	const CANVAS_HEIGHT = 540;
	// Background/eraser constants only — the palette itself comes from owned colors.
	const BACKGROUND = '#FFFFFF';
	const UNDO_LIMIT = 20;
	const BRUSH_SIZES = [
		{ label: 'S', size: 3 },
		{ label: 'M', size: 8 },
		{ label: 'L', size: 16 }
	] as const;

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let ctx: CanvasRenderingContext2D | null = null;
	let painting = $state(false);
	let lastPoint = { x: 0, y: 0 };
	let undoStack = $state<ImageData[]>([]);

	const palette = $derived((data.colors ?? []) as ColorRow[]);
	let activeColor = $state('');

	$effect(() => {
		// Default to the first owned color once data arrives.
		if (!activeColor && palette.length > 0) {
			activeColor = palette[0].hex;
		}
	});
	let tool = $state<'brush' | 'eraser'>('brush');
	let brushSize = $state<number>(BRUSH_SIZES[1].size);

	onMount(() => {
		if (!canvasEl) return;
		ctx = canvasEl.getContext('2d');
		if (!ctx) return;
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
		ctx.fillStyle = BACKGROUND;
		ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
	});

	function toCanvasPoint(event: PointerEvent) {
		if (!canvasEl) return { x: 0, y: 0 };
		const rect = canvasEl.getBoundingClientRect();
		return {
			x: ((event.clientX - rect.left) * CANVAS_WIDTH) / rect.width,
			y: ((event.clientY - rect.top) * CANVAS_HEIGHT) / rect.height
		};
	}

	function pushUndo() {
		if (!ctx) return;
		undoStack = [...undoStack, ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)].slice(
			-UNDO_LIMIT
		);
	}

	function strokeStyle() {
		return tool === 'eraser' ? BACKGROUND : activeColor;
	}

	function drawSegment(from: { x: number; y: number }, to: { x: number; y: number }) {
		if (!ctx) return;
		ctx.strokeStyle = strokeStyle();
		ctx.lineWidth = brushSize;
		ctx.beginPath();
		ctx.moveTo(from.x, from.y);
		ctx.lineTo(to.x, to.y);
		ctx.stroke();
	}

	function handlePointerDown(event: PointerEvent) {
		if (!canvasEl || !ctx || palette.length === 0) return;
		if (tool === 'brush' && !activeColor) return;
		canvasEl.setPointerCapture(event.pointerId);
		pushUndo();
		painting = true;
		lastPoint = toCanvasPoint(event);
		drawSegment(lastPoint, lastPoint);
	}

	function handlePointerMove(event: PointerEvent) {
		if (!painting) return;
		const point = toCanvasPoint(event);
		drawSegment(lastPoint, point);
		lastPoint = point;
	}

	function handlePointerUp() {
		painting = false;
	}

	function undo() {
		if (!ctx || undoStack.length === 0) return;
		const snapshot = undoStack[undoStack.length - 1];
		undoStack = undoStack.slice(0, -1);
		ctx.putImageData(snapshot, 0, 0);
	}

	function clearCanvas() {
		if (!ctx) return;
		if (!confirm('Clear the canvas? This cannot be redone, but you can undo.')) return;
		pushUndo();
		ctx.fillStyle = BACKGROUND;
		ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
	}

	function selectColor(hex: string) {
		activeColor = hex;
		tool = 'brush';
	}
</script>

<svelte:head>
	<title>Draw | The Official Color Registry</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Draw</h1>
		<p class="text-gray-400">
			Paint with the colors you own. Client-side prototype — drawings are not saved.
		</p>
	</div>

	{#if palette.length === 0}
		<div class="space-y-3 rounded-xl border border-gray-700 bg-gray-800 p-8 text-center">
			<div class="text-4xl">🎨</div>
			<h2 class="text-xl font-bold">You don't own any colors yet</h2>
			<p class="text-gray-400">Claim a color to start painting with it.</p>
			<a
				href={resolve('/picker')}
				class="inline-block rounded-lg bg-purple-600 px-4 py-2 transition-colors hover:bg-purple-500"
			>
				Claim a Color
			</a>
		</div>
	{:else}
		<!-- Toolbar -->
		<div
			class="flex flex-wrap items-center gap-3 rounded-xl border border-gray-700 bg-gray-800 p-3"
		>
			<div class="flex items-center gap-1">
				<button
					onclick={() => (tool = 'brush')}
					aria-pressed={tool === 'brush'}
					class="rounded-lg px-3 py-2 text-sm transition-colors {tool === 'brush'
						? 'bg-purple-600 text-white'
						: 'bg-gray-700 text-gray-300 hover:text-white'}"
				>
					🖌️ Brush
				</button>
				<button
					onclick={() => (tool = 'eraser')}
					aria-pressed={tool === 'eraser'}
					class="rounded-lg px-3 py-2 text-sm transition-colors {tool === 'eraser'
						? 'bg-purple-600 text-white'
						: 'bg-gray-700 text-gray-300 hover:text-white'}"
				>
					🧽 Eraser
				</button>
			</div>

			<div class="flex items-center gap-1">
				{#each BRUSH_SIZES as preset (preset.label)}
					<button
						onclick={() => (brushSize = preset.size)}
						aria-pressed={brushSize === preset.size}
						aria-label={'Brush size ' + preset.label}
						class="h-9 w-9 rounded-lg text-sm font-bold transition-colors {brushSize === preset.size
							? 'bg-purple-600 text-white'
							: 'bg-gray-700 text-gray-300 hover:text-white'}"
					>
						{preset.label}
					</button>
				{/each}
			</div>

			<div class="flex items-center gap-2">
				<button
					onclick={undo}
					disabled={undoStack.length === 0}
					class="rounded-lg bg-gray-700 px-3 py-2 text-sm text-gray-300 transition-colors hover:text-white disabled:opacity-40 disabled:hover:text-gray-300"
				>
					↩️ Undo
				</button>
				<button
					onclick={clearCanvas}
					class="rounded-lg bg-gray-700 px-3 py-2 text-sm text-gray-300 transition-colors hover:text-red-400"
				>
					🗑️ Clear
				</button>
			</div>

			<div class="ml-auto flex items-center gap-2 text-sm text-gray-400">
				<span>Active:</span>
				<span
					class="inline-block h-5 w-5 rounded border border-gray-600"
					style="background-color: {tool === 'eraser' ? BACKGROUND : activeColor}"
				></span>
				<span class="font-mono text-gray-300">
					{tool === 'eraser' ? 'eraser' : '#' + activeColor}
				</span>
			</div>
		</div>

		<!-- Palette: owned colors only -->
		<div class="rounded-xl border border-gray-700 bg-gray-800 p-3">
			<h2 class="mb-2 text-sm text-gray-400">Your colors ({palette.length})</h2>
			<div class="flex flex-wrap gap-2">
				{#each palette as color (color.hex)}
					<button
						onclick={() => selectColor(color.hex)}
						aria-pressed={tool === 'brush' && activeColor === color.hex}
						aria-label={'Paint with ' + color.hex}
						title={color.name ? color.name + ' (#' + color.hex + ')' : '#' + color.hex}
						style="background-color: #{color.hex}"
						class="h-8 w-8 rounded-lg border-2 transition-transform hover:scale-110 {activeColor ===
							color.hex && tool === 'brush'
							? 'border-white'
							: 'border-gray-600'}"
					></button>
				{/each}
			</div>
		</div>

		<!-- Canvas -->
		<div class="overflow-auto rounded-xl border border-gray-700">
			<canvas
				bind:this={canvasEl}
				width={CANVAS_WIDTH}
				height={CANVAS_HEIGHT}
				aria-label="Drawing canvas"
				class="block w-full max-w-full cursor-crosshair touch-none bg-white"
				onpointerdown={handlePointerDown}
				onpointermove={handlePointerMove}
				onpointerup={handlePointerUp}
				onpointercancel={handlePointerUp}
			></canvas>
		</div>
	{/if}
</div>
