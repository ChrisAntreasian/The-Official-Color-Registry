<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import type { ListingWithDetails } from '$lib/database.types';
	import { getContrastColor, formatHex } from '$lib/utils/color';

	let { data } = $props();

	let sortBy = $derived(data.sort);
	let filterType = $derived(data.type);
	let purchasing = $state<string | null>(null);

	function updateFilters() {
		const params = new SvelteURLSearchParams();
		if (filterType !== 'all') params.set('type', filterType);
		if (sortBy !== 'newest') params.set('sort', sortBy);
		const query = params.toString();
		window.location.assign(query ? `${resolve('/market')}?${query}` : resolve('/market'));
	}

	function navigateToPage(pageNumber: number) {
		const params = new SvelteURLSearchParams();
		if (pageNumber > 1) params.set('page', String(pageNumber));
		if (data.type !== 'all') params.set('type', data.type);
		if (data.sort !== 'newest') params.set('sort', data.sort);
		const query = params.toString();
		window.location.assign(query ? `${resolve('/market')}?${query}` : resolve('/market'));
	}

	async function buyColor(listing: ListingWithDetails) {
		if (!data.user) {
			window.location.assign(`${resolve('/login')}?redirectTo=${encodeURIComponent(resolve('/market'))}`);
			return;
		}

		if (!confirm(`Buy ${formatHex(listing.color_hex)} for 💰 ${listing.price}?`)) {
			return;
		}

		purchasing = listing.id;

		try {
			// TODO: Implement buy RPC function
			const { error } = await data.supabase.rpc('buy_color', {
				listing_id: listing.id,
				buyer_id: data.user.id
			});

			if (error) throw error;

			await invalidateAll();
			goto(resolve('/color/[hex]', { hex: listing.color_hex }));
		} catch (err) {
			alert(err instanceof Error ? err.message : 'Failed to purchase');
		} finally {
			purchasing = null;
		}
	}

	let totalPages = $derived(Math.ceil(data.total / data.limit));
</script>

<svelte:head>
	<title>Marketplace | The Official Color Registry</title>
</svelte:head>

<div class="space-y-8">
	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold">Marketplace</h1>
			<p class="text-gray-400">{data.total} colors for sale or rent</p>
		</div>

		<!-- Filters -->
		<div class="flex gap-4">
			<select
				bind:value={filterType}
				onchange={updateFilters}
				class="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
			>
				<option value="all">All Listings</option>
				<option value="sale">For Sale</option>
				<option value="rental">For Rent</option>
			</select>

			<select
				bind:value={sortBy}
				onchange={updateFilters}
				class="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
			>
				<option value="newest">Newest First</option>
				<option value="price-low">Price: Low to High</option>
				<option value="price-high">Price: High to Low</option>
			</select>
		</div>
	</div>

	<!-- Listings Grid -->
	{#if data.listings.length > 0}
		<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
			{#each data.listings as listing (listing.id)}
				{@const color = listing.color}
				{@const textColor = getContrastColor(listing.color_hex)}
				<div class="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden hover:border-gray-700 transition-colors">
					<!-- Color Preview -->
					<a
						href={resolve('/color/[hex]', { hex: listing.color_hex })}
						class="block aspect-square flex items-center justify-center"
						style="background-color: #{listing.color_hex}; color: {textColor};"
					>
						<div class="text-center p-4">
							<p class="font-mono font-bold text-2xl">{formatHex(listing.color_hex)}</p>
							{#if color?.name}
								<p class="mt-2 opacity-80">"{color.name}"</p>
							{/if}
						</div>
					</a>

					<!-- Listing Info -->
					<div class="p-4 space-y-3">
						<div class="flex items-center justify-between">
							<span class="text-xs font-medium px-2 py-1 rounded-full {listing.type === 'sale' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}">
								{listing.type === 'sale' ? '💰 For Sale' : '⏰ For Rent'}
							</span>
							{#if listing.seller}
								<a href={resolve('/user/[username]', { username: listing.seller.username })} class="text-sm text-gray-400 hover:text-white">
									@{listing.seller.username}
								</a>
							{/if}
						</div>

						<div class="flex items-center justify-between">
							<p class="text-2xl font-bold">
								<span class="text-yellow-400">💰</span> {listing.price}
							</p>
							
							{#if data.user?.id === listing.seller_id}
								<span class="text-sm text-gray-500">Your listing</span>
							{:else}
								<button
									onclick={() => buyColor(listing)}
									disabled={purchasing === listing.id}
									class="px-4 py-2 bg-purple-500 text-white font-bold rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
								>
									{purchasing === listing.id ? '...' : 'Buy'}
								</button>
							{/if}
						</div>

						{#if listing.type === 'rental'}
							<p class="text-xs text-gray-500">30 minute rental</p>
						{/if}
					</div>
				</div>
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
			<div class="text-6xl mb-4">🏪</div>
			<p class="text-xl text-gray-400 mb-4">No listings yet</p>
			<p class="text-gray-500 mb-6">Be the first to list a color for sale!</p>
			<a
				href={resolve('/dashboard')}
				class="inline-block px-6 py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200 transition-colors"
			>
				Go to Dashboard
			</a>
		</div>
	{/if}
</div>
