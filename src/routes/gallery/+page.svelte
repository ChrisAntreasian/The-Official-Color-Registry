<script lang="ts">
	import ColorCard from '$lib/components/ColorCard.svelte';
	import { resolve } from '$app/paths';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

	let { data } = $props();

	// Initialize from data but keep as local state for form inputs
	let searchInput = $derived(data.search);
	let sortBy = $derived(data.sort);

	function handleSearch(e: Event) {
		e.preventDefault();
		updateFilters();
	}

	function updateFilters() {
		const params = new SvelteURLSearchParams();
		if (searchInput) params.set('search', searchInput);
		if (sortBy !== 'newest') params.set('sort', sortBy);
		const query = params.toString();
		window.location.assign(query ? `${resolve('/gallery')}?${query}` : resolve('/gallery'));
	}

	function handleSortChange(e: Event) {
		sortBy = (e.target as HTMLSelectElement).value;
		updateFilters();
	}

	function navigateToPage(pageNumber: number) {
		const params = new SvelteURLSearchParams();
		if (pageNumber > 1) params.set('page', String(pageNumber));
		if (data.search) params.set('search', data.search);
		if (data.sort !== 'newest') params.set('sort', data.sort);
		const query = params.toString();
		window.location.assign(query ? `${resolve('/gallery')}?${query}` : resolve('/gallery'));
	}

	let totalPages = $derived(Math.ceil(data.total / data.limit));
</script>

<svelte:head>
	<title>Gallery | The Official Color Registry</title>
</svelte:head>

<div class="space-y-8">
	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold">Color Gallery</h1>
			<p class="text-gray-400">{data.total.toLocaleString()} colors claimed</p>
		</div>

		<!-- Filters -->
		<div class="flex flex-col sm:flex-row gap-4">
			<form onsubmit={handleSearch} class="relative">
				<input
					type="text"
					bind:value={searchInput}
					placeholder="Search colors or names..."
					class="w-full sm:w-64 px-4 py-2 pl-10 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
				/>
				<svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
				</svg>
			</form>

			<select
				value={sortBy}
				onchange={handleSortChange}
				class="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
			>
				<option value="newest">Newest First</option>
				<option value="oldest">Oldest First</option>
				<option value="named">Recently Named</option>
				<option value="price-high">Price: High to Low</option>
				<option value="price-low">Price: Low to High</option>
			</select>
		</div>
	</div>

	<!-- Color Grid -->
	{#if data.colors.length > 0}
		<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
			{#each data.colors as color (color.hex)}
				<ColorCard
					hex={color.hex}
					name={color.name}
					owner={color.users?.username}
					href={resolve('/color/[hex]', { hex: color.hex })}
				/>
			{/each}
		</div>

		<!-- Pagination -->
		{#if totalPages > 1}
			<div class="flex justify-center gap-2">
				{#if data.page > 1}
					<button
						onclick={() => navigateToPage(data.page - 1)}
						type="button"
						class="px-4 py-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
					>
						← Prev
					</button>
				{/if}

				<span class="px-4 py-2 text-gray-400">
					Page {data.page} of {totalPages}
				</span>

				{#if data.page < totalPages}
					<button
						onclick={() => navigateToPage(data.page + 1)}
						type="button"
						class="px-4 py-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
					>
						Next →
					</button>
				{/if}
			</div>
		{/if}
	{:else}
		<div class="text-center py-16">
			<div class="text-6xl mb-4">🎨</div>
			{#if data.search}
				<p class="text-xl text-gray-400 mb-4">No colors found for "{data.search}"</p>
				<a href={resolve('/gallery')} class="text-purple-400 hover:text-purple-300">Clear search</a>
			{:else}
				<p class="text-xl text-gray-400 mb-4">No colors have been claimed yet</p>
				<a
					href={resolve('/picker')}
					class="inline-block px-6 py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200 transition-colors"
				>
					Be the First!
				</a>
			{/if}
		</div>
	{/if}
</div>
