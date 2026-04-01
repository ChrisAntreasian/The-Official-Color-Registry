<script lang="ts">
	import {
		hexToRgb,
		hexToHsl,
		isValidHex,
		normalizeHex,
		getContrastColor,
		randomHex
	} from '$lib/utils/color';
	import { getColorPrice } from '$lib/config';

	interface Props {
		value?: string;
		onchange?: (hex: string) => void;
	}

	let { value = $bindable('FF5733'), onchange }: Props = $props();

	let hue = $state(0);
	let saturation = $state(100);
	let lightness = $state(50);
	let hexInput = $state(value);

	// Sync hex input with value
	$effect(() => {
		hexInput = value;
		const hsl = hexToHsl(value);
		hue = hsl.h;
		saturation = hsl.s;
		lightness = hsl.l;
	});

	function handleHexInput(e: Event) {
		const input = (e.target as HTMLInputElement).value.replace('#', '').toUpperCase();
		hexInput = input;

		if (isValidHex(input)) {
			value = normalizeHex(input);
			onchange?.(value);
		}
	}

	function handleHueChange(e: Event) {
		hue = parseInt((e.target as HTMLInputElement).value);
		updateFromHSL();
	}

	function handleSaturationChange(e: Event) {
		saturation = parseInt((e.target as HTMLInputElement).value);
		updateFromHSL();
	}

	function handleLightnessChange(e: Event) {
		lightness = parseInt((e.target as HTMLInputElement).value);
		updateFromHSL();
	}

	function updateFromHSL() {
		// Convert HSL to RGB to Hex
		const c = ((1 - Math.abs((2 * lightness) / 100 - 1)) * saturation) / 100;
		const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
		const m = lightness / 100 - c / 2;

		let r = 0,
			g = 0,
			b = 0;

		if (hue < 60) {
			r = c;
			g = x;
			b = 0;
		} else if (hue < 120) {
			r = x;
			g = c;
			b = 0;
		} else if (hue < 180) {
			r = 0;
			g = c;
			b = x;
		} else if (hue < 240) {
			r = 0;
			g = x;
			b = c;
		} else if (hue < 300) {
			r = x;
			g = 0;
			b = c;
		} else {
			r = c;
			g = 0;
			b = x;
		}

		const toHex = (n: number) =>
			Math.round((n + m) * 255)
				.toString(16)
				.padStart(2, '0');
		const newHex = (toHex(r) + toHex(g) + toHex(b)).toUpperCase();

		value = newHex;
		hexInput = newHex;
		onchange?.(newHex);
	}

	function generateRandom() {
		const newHex = randomHex();
		value = newHex;
		hexInput = newHex;
		onchange?.(newHex);
	}

	let price = $derived(getColorPrice(value));
	let textColor = $derived(getContrastColor(value));
	let rgb = $derived(hexToRgb(value));
</script>

<div class="space-y-6">
	<!-- Color Preview -->
	<div
		class="flex aspect-video items-center justify-center rounded-2xl shadow-2xl transition-colors"
		style="background-color: #{value}; color: {textColor};"
	>
		<div class="text-center">
			<p class="font-mono text-4xl font-bold">#{value}</p>
			<p class="mt-2 text-sm opacity-75">
				RGB({rgb.r}, {rgb.g}, {rgb.b})
			</p>
		</div>
	</div>

	<!-- Hex Input -->
	<div class="flex gap-4">
		<div class="flex-1">
			<label for="hex-input" class="mb-2 block text-sm font-medium text-gray-400">
				Hex Value
			</label>
			<div class="relative">
				<span class="absolute top-1/2 left-4 -translate-y-1/2 font-mono text-gray-500">#</span>
				<input
					type="text"
					id="hex-input"
					value={hexInput}
					oninput={handleHexInput}
					maxlength={6}
					class="w-full rounded-lg border border-gray-700 bg-gray-800 py-3 pr-4 pl-8 font-mono text-white uppercase placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:outline-none"
					placeholder="FF5733"
				/>
			</div>
		</div>
		<div class="flex items-end">
			<button
				type="button"
				onclick={generateRandom}
				class="rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-gray-300 transition-colors hover:bg-gray-700 hover:text-white"
				title="Random color"
			>
				🎲
			</button>
		</div>
	</div>

	<!-- Sliders -->
	<div class="space-y-4">
		<!-- Hue -->
		<div>
			<label for="hue" class="mb-2 block text-sm font-medium text-gray-400">
				Hue: {hue}°
			</label>
			<input
				type="range"
				id="hue"
				min="0"
				max="359"
				value={hue}
				oninput={handleHueChange}
				class="h-3 w-full cursor-pointer appearance-none rounded-lg"
				style="background: linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000);"
			/>
		</div>

		<!-- Saturation -->
		<div>
			<label for="saturation" class="mb-2 block text-sm font-medium text-gray-400">
				Saturation: {saturation}%
			</label>
			<input
				type="range"
				id="saturation"
				min="0"
				max="100"
				value={saturation}
				oninput={handleSaturationChange}
				class="h-3 w-full cursor-pointer appearance-none rounded-lg bg-gray-700"
			/>
		</div>

		<!-- Lightness -->
		<div>
			<label for="lightness" class="mb-2 block text-sm font-medium text-gray-400">
				Lightness: {lightness}%
			</label>
			<input
				type="range"
				id="lightness"
				min="0"
				max="100"
				value={lightness}
				oninput={handleLightnessChange}
				class="h-3 w-full cursor-pointer appearance-none rounded-lg bg-gradient-to-r from-black via-gray-500 to-white"
			/>
		</div>
	</div>

	<!-- Price Display -->
	<div
		class="flex items-center justify-between rounded-xl border border-gray-700 bg-gray-800/50 p-4"
	>
		<div>
			<p class="text-sm text-gray-400">Price</p>
			<p class="flex items-center gap-2 text-2xl font-bold">
				<span class="text-yellow-400">💰</span>
				{price}
			</p>
		</div>
		{#if price > 100}
			<span class="rounded-full bg-purple-500/20 px-3 py-1 text-sm font-medium text-purple-400">
				Premium Color
			</span>
		{/if}
	</div>
</div>

<style>
	input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 20px;
		height: 20px;
		background: white;
		border-radius: 50%;
		cursor: pointer;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
	}

	input[type='range']::-moz-range-thumb {
		width: 20px;
		height: 20px;
		background: white;
		border-radius: 50%;
		cursor: pointer;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
		border: none;
	}
</style>
