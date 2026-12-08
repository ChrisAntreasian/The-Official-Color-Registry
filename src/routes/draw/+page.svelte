<script lang="ts">
	import { resolve } from '$app/paths';
	import type {
		CanvasSessionRow,
		CanvasStroke,
		ColorRow,
		SaveCanvasSessionResult
	} from '$lib/database.types';

	let { data } = $props();

	const CANVAS_WIDTH = 960;
	const CANVAS_HEIGHT = 540;
	// Background/eraser constants only — the palette itself comes from owned colors.
	const BACKGROUND = '#FFFFFF';
	// Strokes painted with the eraser are stored with this color marker;
	// the server skips ownership validation for it.
	const ERASER = 'eraser';
	const BRUSH_SIZES = [
		{ label: 'S', size: 3 },
		{ label: 'M', size: 8 },
		{ label: 'L', size: 16 }
	] as const;

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let ctx: CanvasRenderingContext2D | null = null;
	let painting = $state(false);
	let currentStroke = $state<CanvasStroke | null>(null);

	// Hexes the server refused on save — filtered out of the palette so they
	// can't be reused until the page reloads.
	let removedHexes = $state<string[]>([]);
	const palette = $derived(
		((data.colors ?? []) as ColorRow[]).filter((color) => !removedHexes.includes(color.hex))
	);
	let activeColor = $state('');

	$effect(() => {
		// Default to the first owned color once data arrives.
		if (!activeColor && palette.length > 0) {
			activeColor = palette[0].hex;
		}
	});
	let tool = $state<'brush' | 'eraser'>('brush');
	let brushSize = $state<number>(BRUSH_SIZES[1].size);

	// Persisted session state (ticket 008). Saving is explicit via the
	// Save button (not autosave) to keep RPC chatter low.
	let strokes = $state<CanvasStroke[]>([]);
	let sessionId = $state<string | null>(null);
	let sessionName = $state('Untitled');
	let saving = $state(false);
	let saveError = $state('');
	let saveMessage = $state('');

	// Restore the most recent saved session exactly once, when data arrives.
	let sessionRestored = false;
	let pendingCanvasRender = false;

	$effect(() => {
		if (sessionRestored) return;
		const session = data.canvasSession as CanvasSessionRow | null | undefined;
		if (!session) return;
		sessionRestored = true;
		sessionId = session.id;
		sessionName = session.name || 'Untitled';
		strokes = Array.isArray(session.strokes) ? (session.strokes as unknown as CanvasStroke[]) : [];
		pendingCanvasRender = true;
	});

	// Set up the canvas context and render pending strokes once the canvas
	// exists (the canvas appears only after the palette effect fills it).
	$effect(() => {
		if (!canvasEl) return;
		ctx = canvasEl.getContext('2d');
		if (!ctx) return;
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
		if (pendingCanvasRender) {
			pendingCanvasRender = false;
			renderAll();
		}
	});

	function strokeColor(stroke: CanvasStroke) {
		return stroke.color === ERASER ? BACKGROUND : '#' + stroke.color;
	}

	function renderStroke(stroke: CanvasStroke) {
		if (!ctx) return;
		ctx.strokeStyle = strokeColor(stroke);
		ctx.lineWidth = stroke.size;
		const points = stroke.points;
		if (points.length === 1) {
			// Dot for a single-point stroke.
			ctx.beginPath();
			ctx.arc(points[0].x, points[0].y, stroke.size / 2, 0, Math.PI * 2);
			ctx.fillStyle = ctx.strokeStyle;
			ctx.fill();
			return;
		}
		ctx.beginPath();
		ctx.moveTo(points[0].x, points[0].y);
		for (let i = 1; i < points.length; i++) {
			ctx.lineTo(points[i].x, points[i].y);
		}
		ctx.stroke();
	}

	function renderAll() {
		if (!ctx) return;
		ctx.fillStyle = BACKGROUND;
		ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
		for (const stroke of strokes) {
			renderStroke(stroke);
		}
	}

	function toCanvasPoint(event: PointerEvent) {
		if (!canvasEl) return { x: 0, y: 0 };
		const rect = canvasEl.getBoundingClientRect();
		return {
			x: ((event.clientX - rect.left) * CANVAS_WIDTH) / rect.width,
			y: ((event.clientY - rect.top) * CANVAS_HEIGHT) / rect.height
		};
	}

	function handlePointerDown(event: PointerEvent) {
		if (!canvasEl || !ctx || palette.length === 0) return;
		if (tool === 'brush' && !activeColor) return;
		canvasEl.setPointerCapture(event.pointerId);
		painting = true;
		const point = toCanvasPoint(event);
		const stroke: CanvasStroke = {
			color: tool === 'eraser' ? ERASER : activeColor,
			size: brushSize,
			points: [point]
		};
		strokes = [...strokes, stroke];
		currentStroke = stroke;
		renderStroke(stroke);
	}

	function handlePointerMove(event: PointerEvent) {
		if (!painting || !currentStroke) return;
		const point = toCanvasPoint(event);
		const from = currentStroke.points[currentStroke.points.length - 1];
		currentStroke.points.push(point);
		if (ctx) {
			ctx.strokeStyle = strokeColor(currentStroke);
			ctx.lineWidth = currentStroke.size;
			ctx.beginPath();
			ctx.moveTo(from.x, from.y);
			ctx.lineTo(point.x, point.y);
			ctx.stroke();
		}
	}

	function handlePointerUp() {
		painting = false;
		currentStroke = null;
	}

	function undo() {
		if (strokes.length === 0) return;
		strokes = strokes.slice(0, -1);
		renderAll();
	}

	function clearCanvas() {
		if (!ctx) return;
		if (!confirm('Clear the canvas? This cannot be redone, but you can undo.')) return;
		strokes = [];
		renderAll();
	}

	function selectColor(hex: string) {
		activeColor = hex;
		tool = 'brush';
	}

	async function saveSession() {
		if (saving) return;
		saving = true;
		saveError = '';
		saveMessage = '';

		try {
			const { data: result, error } = await data.supabase.rpc('save_canvas_session', {
				session: {
					id: sessionId,
					name: sessionName || 'Untitled',
					strokes
				}
			});
			if (error) throw error;

			const payload = result as unknown as SaveCanvasSessionResult;
			if (!payload.success) {
				const offenders = payload.offending ?? (payload.hex ? [payload.hex] : []);
				if (offenders.length > 0) {
					// Remove refused colors from the palette so they can't be reused.
					const nextRemoved = [...removedHexes];
					for (const hex of offenders) {
						if (!nextRemoved.includes(hex)) {
							nextRemoved.push(hex);
						}
					}
					removedHexes = nextRemoved;
					if (offenders.includes(activeColor)) {
						const remaining = ((data.colors ?? []) as ColorRow[]).filter(
							(color) => !nextRemoved.includes(color.hex)
						);
						activeColor = remaining[0]?.hex ?? '';
						tool = 'brush';
					}
				}
				saveError = payload.error || 'Save rejected by the server';
			} else {
				sessionId = payload.id ?? sessionId;
				saveMessage = 'Saved';
			}
		} catch (err) {
			saveError = err instanceof Error ? err.message : 'Failed to save drawing';
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head>
	<title>Draw | The Official Color Registry</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-bold">Draw</h1>
		<p class="text-gray-400">
			Paint with the colors you own. Saving is server-verified — only currently owned colors can be
			saved.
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
					disabled={strokes.length === 0}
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

		<!-- Save bar -->
		<div
			class="flex flex-wrap items-center gap-3 rounded-xl border border-gray-700 bg-gray-800 p-3"
		>
			<label class="flex items-center gap-2 text-sm text-gray-400">
				Name
				<input
					type="text"
					bind:value={sessionName}
					maxlength={100}
					aria-label="Session name"
					class="w-48 rounded-lg border border-gray-600 bg-gray-900 px-3 py-2 text-sm text-white"
				/>
			</label>
			<button
				onclick={saveSession}
				disabled={saving}
				class="rounded-lg bg-purple-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-purple-500 disabled:opacity-40"
			>
				{saving ? 'Saving…' : '💾 Save drawing'}
			</button>
			{#if saveMessage}
				<span class="text-sm text-green-400" role="status">{saveMessage}</span>
			{/if}
			{#if saveError}
				<span class="text-sm text-red-400" role="alert">{saveError}</span>
			{/if}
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
