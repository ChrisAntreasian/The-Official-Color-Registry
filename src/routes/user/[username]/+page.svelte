<script lang="ts">
	import ColorCard from '$lib/components/ColorCard.svelte';
	import { resolve } from '$app/paths';

	let { data } = $props();

	let isOwnProfile = $derived(data.user?.id === data.profile.id);
</script>

<svelte:head>
	<title>@{data.profile.username} | The Official Color Registry</title>
</svelte:head>

<div class="max-w-4xl mx-auto space-y-8">
	<!-- Profile Header -->
	<div class="bg-gray-900 rounded-2xl p-8 border border-gray-800">
		<div class="flex flex-col sm:flex-row sm:items-center gap-6">
			<!-- Avatar -->
			<div class="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-4xl font-bold shrink-0">
				{data.profile.username.charAt(0).toUpperCase()}
			</div>

			<!-- Info -->
			<div class="flex-1">
				<h1 class="text-3xl font-bold">@{data.profile.username}</h1>
				<p class="text-gray-400 mt-1">
					Joined {new Date(data.profile.created_at).toLocaleDateString()}
				</p>

				{#if isOwnProfile}
					<a
						href={resolve('/dashboard')}
						class="inline-block mt-4 px-4 py-2 bg-gray-800 text-sm rounded-lg hover:bg-gray-700 transition-colors"
					>
						Edit Profile →
					</a>
				{/if}
			</div>

			<!-- Stats -->
			<div class="flex gap-6 text-center">
				<div>
					<p class="text-3xl font-bold">{data.stats.colorCount}</p>
					<p class="text-sm text-gray-400">Colors</p>
				</div>
				<div>
					<p class="text-3xl font-bold text-yellow-400">💰 {data.stats.totalValue.toLocaleString()}</p>
					<p class="text-sm text-gray-400">Portfolio Value</p>
				</div>
			</div>
		</div>
	</div>

	<!-- Colors -->
	<section class="space-y-4">
		<h2 class="text-xl font-bold">
			{isOwnProfile ? 'My Colors' : `${data.profile.username}'s Colors`}
		</h2>

		{#if data.colors.length > 0}
			<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
				{#each data.colors as color (color.hex)}
					<ColorCard
						hex={color.hex}
						name={color.name}
						href={resolve('/color/[hex]', { hex: color.hex })}
					/>
				{/each}
			</div>
		{:else}
			<div class="text-center py-12 bg-gray-900 rounded-xl border border-gray-800">
				<div class="text-4xl mb-4">🎨</div>
				{#if isOwnProfile}
					<p class="text-gray-400 mb-4">You haven't claimed any colors yet</p>
					<a
						href={resolve('/picker')}
						class="inline-block px-6 py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200 transition-colors"
					>
						Claim Your First Color
					</a>
				{:else}
					<p class="text-gray-400">{data.profile.username} hasn't claimed any colors yet</p>
				{/if}
			</div>
		{/if}
	</section>

	<!-- Named Colors Highlight -->
	{#if data.colors.filter(c => c.name).length > 0}
		{@const namedColors = data.colors.filter(c => c.name)}
		<section class="space-y-4">
			<h2 class="text-xl font-bold">Named Colors</h2>
			<div class="grid gap-4">
				{#each namedColors.slice(0, 5) as color (color.hex)}
					<a
						href={resolve('/color/[hex]', { hex: color.hex })}
						class="flex items-center gap-4 p-4 bg-gray-900 rounded-xl border border-gray-800 hover:border-gray-700 transition-colors"
					>
						<div
							class="w-16 h-16 rounded-lg shrink-0"
							style="background-color: #{color.hex};"
						></div>
						<div>
							<p class="font-mono text-gray-400">#{color.hex}</p>
							<p class="text-lg font-medium">"{color.name}"</p>
						</div>
					</a>
				{/each}
			</div>
		</section>
	{/if}
</div>
