<script lang="ts">
	import ColorCard from '$lib/components/ColorCard.svelte';
	import { resolve } from '$app/paths';
	import { randomHex } from '$lib/utils/color';

	// Sample featured colors (will be from DB later)
	const featuredColors = [
		{ hex: 'FF5733', name: 'Angry Sunset', owner: 'colorlord' },
		{ hex: '3498DB', name: 'Corporate Sadness', owner: 'designerguy' },
		{ hex: '2ECC71', name: 'Money Printer Green', owner: 'cryptobro' },
		{ hex: '9B59B6', name: 'Bruised Ego', owner: 'artiste' },
		{ hex: 'F39C12', name: 'Cheese Tax', owner: 'foodie' },
		{ hex: '1ABC9C', name: 'Minty Fresh Regret', owner: 'anonymous' },
		{ hex: 'E74C3C', name: 'Error Message Red', owner: 'developer' },
		{ hex: '34495E', name: 'Existential Dread', owner: 'philosopher' }
	];

	// Generate random color for hero
	let heroColor = $state(randomHex());

	function shuffleHeroColor() {
		heroColor = randomHex();
	}
</script>

<div class="space-y-16">
	<!-- Hero Section -->
	<section class="space-y-8 py-16 text-center">
		<h1 class="text-5xl font-black tracking-tight md:text-7xl">
			The Official
			<br />
			<span
				class="bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent"
			>
				Color Registry
			</span>
		</h1>

		<p class="mx-auto max-w-2xl text-xl text-gray-400">
			Own a piece of the spectrum. Name it something ridiculous. Trade it like the digital asset it
			always was.
		</p>

		<!-- Interactive Color Preview -->
		<div class="flex flex-col items-center gap-4">
			<button
				onclick={shuffleHeroColor}
				class="h-40 w-40 cursor-pointer rounded-2xl border-4 border-white/10 shadow-2xl transition-all hover:scale-110"
				style="background-color: #{heroColor};"
				title="Click to randomize"
			>
				<span class="sr-only">Random color: #{heroColor}</span>
			</button>
			<p class="font-mono text-lg text-gray-400">
				#{heroColor} <span class="text-gray-600">← This could be yours</span>
			</p>
		</div>

		<div class="flex flex-wrap justify-center gap-4">
			<a
				href={resolve('/picker')}
				class="rounded-xl bg-white px-8 py-4 text-lg font-bold text-gray-900 transition-colors hover:bg-gray-200"
			>
				🎨 Claim a Color
			</a>
			<a
				href={resolve('/gallery')}
				class="rounded-xl border border-gray-700 bg-gray-800 px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-gray-700"
			>
				Browse Gallery
			</a>
		</div>
	</section>

	<!-- Stats Section -->
	<section class="grid grid-cols-2 gap-4 text-center md:grid-cols-4">
		<div class="rounded-xl border border-gray-800 bg-gray-900 p-6">
			<p class="text-3xl font-bold text-white">16.7M</p>
			<p class="text-sm text-gray-500">Possible Colors</p>
		</div>
		<div class="rounded-xl border border-gray-800 bg-gray-900 p-6">
			<p class="text-3xl font-bold text-white">0</p>
			<p class="text-sm text-gray-500">Colors Claimed</p>
		</div>
		<div class="rounded-xl border border-gray-800 bg-gray-900 p-6">
			<p class="text-3xl font-bold text-white">100</p>
			<p class="text-sm text-gray-500">Base Price</p>
		</div>
		<div class="rounded-xl border border-gray-800 bg-gray-900 p-6">
			<p class="text-3xl font-bold text-white">1000</p>
			<p class="text-sm text-gray-500">Starting Balance</p>
		</div>
	</section>

	<!-- Featured Colors -->
	<section class="space-y-6">
		<div class="flex items-center justify-between">
			<h2 class="text-2xl font-bold">Recently Named</h2>
			<a href={resolve('/gallery')} class="text-gray-400 transition-colors hover:text-white"> View all → </a>
		</div>

		<div class="grid grid-cols-2 gap-4 md:grid-cols-4">
			{#each featuredColors as color (color.hex)}
				<ColorCard
					hex={color.hex}
					name={color.name}
					owner={color.owner}
					href={resolve('/color/[hex]', { hex: color.hex })}
				/>
			{/each}
		</div>
	</section>

	<!-- How it Works -->
	<section class="space-y-8">
		<h2 class="text-center text-2xl font-bold">How It Works</h2>

		<div class="grid gap-8 md:grid-cols-3">
			<div class="space-y-4 text-center">
				<div
					class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 text-3xl"
				>
					🎨
				</div>
				<h3 class="text-xl font-bold">Pick a Color</h3>
				<p class="text-gray-400">
					Browse 16.7 million hex colors. Find one that speaks to your soul (or makes you laugh).
				</p>
			</div>

			<div class="space-y-4 text-center">
				<div
					class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-500 text-3xl"
				>
					💰
				</div>
				<h3 class="text-xl font-bold">Claim It</h3>
				<p class="text-gray-400">
					Use your coins to claim ownership. Premium colors cost more. Basic colors are 100 coins.
				</p>
			</div>

			<div class="space-y-4 text-center">
				<div
					class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-500 text-3xl"
				>
					✏️
				</div>
				<h3 class="text-xl font-bold">Name It</h3>
				<p class="text-gray-400">
					Give your color an official name. Be funny. Be weird. It's your color now.
				</p>
			</div>
		</div>
	</section>
</div>
