<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';

	let { data } = $props();

	async function handleLogout() {
		await data.supabase.auth.signOut();
		goto(resolve('/'));
	}
</script>

<svelte:head>
	<title>Dashboard | The Official Color Registry</title>
</svelte:head>

<div class="space-y-8">
	<!-- Header -->
	<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold">Dashboard</h1>
			<p class="text-gray-400">Welcome back, @{data.profile?.username}</p>
		</div>
		<div class="flex items-center gap-4">
			<div class="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-xl">
				<span class="text-yellow-400 text-xl">💰</span>
				<span class="text-2xl font-bold">{data.profile?.balance.toLocaleString()}</span>
				<span class="text-gray-500 text-sm">coins</span>
			</div>
			<button
				onclick={handleLogout}
				class="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
			>
				Sign Out
			</button>
		</div>
	</div>

	<!-- Quick Actions -->
	<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
		<a
			href={resolve('/picker')}
			class="p-6 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30 hover:border-purple-500/50 transition-colors group"
		>
			<div class="text-3xl mb-2">🎨</div>
			<h3 class="font-bold text-lg group-hover:text-purple-400 transition-colors">Claim a Color</h3>
			<p class="text-sm text-gray-400">Browse and claim new colors</p>
		</a>
		<a
			href={resolve('/gallery')}
			class="p-6 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl border border-blue-500/30 hover:border-blue-500/50 transition-colors group"
		>
			<div class="text-3xl mb-2">🖼️</div>
			<h3 class="font-bold text-lg group-hover:text-blue-400 transition-colors">Gallery</h3>
			<p class="text-sm text-gray-400">Browse named colors</p>
		</a>
		<a
			href={resolve('/market')}
			class="p-6 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl border border-green-500/30 hover:border-green-500/50 transition-colors group"
		>
			<div class="text-3xl mb-2">💰</div>
			<h3 class="font-bold text-lg group-hover:text-green-400 transition-colors">Marketplace</h3>
			<p class="text-sm text-gray-400">Buy and sell colors</p>
		</a>
	</div>

	<!-- My Colors -->
	<section class="space-y-4">
		<div class="flex items-center justify-between">
			<h2 class="text-xl font-bold">My Colors</h2>
			<a href={resolve('/picker')} class="text-sm text-purple-400 hover:text-purple-300">
				+ Claim more
			</a>
		</div>

		{#if data.colors && data.colors.length > 0}
			<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
				{#each data.colors as color (color.hex)}
					<a
						href={resolve('/color/[hex]', { hex: color.hex })}
						class="aspect-square rounded-xl flex flex-col justify-end p-3 transition-transform hover:scale-105"
						style="background-color: #{color.hex};"
					>
						<div class="bg-black/50 backdrop-blur-sm rounded-lg p-2 text-xs">
							<p class="font-mono font-bold">#{color.hex}</p>
							{#if color.name}
								<p class="truncate opacity-80">"{color.name}"</p>
							{:else}
								<p class="italic opacity-60">Unnamed</p>
							{/if}
						</div>
					</a>
				{/each}
			</div>
		{:else}
			<div class="text-center py-12 bg-gray-900 rounded-xl border border-gray-800">
				<div class="text-4xl mb-4">🎨</div>
				<p class="text-gray-400 mb-4">You haven't claimed any colors yet</p>
				<a
					href={resolve('/picker')}
					class="inline-block px-6 py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200 transition-colors"
				>
					Claim Your First Color
				</a>
			</div>
		{/if}
	</section>

	<!-- Recent Transactions -->
	<section class="space-y-4">
		<h2 class="text-xl font-bold">Recent Activity</h2>

		{#if data.transactions && data.transactions.length > 0}
			<div class="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
				<table class="w-full text-sm">
					<thead class="bg-gray-800/50">
						<tr>
							<th class="px-4 py-3 text-left text-gray-400 font-medium">Color</th>
							<th class="px-4 py-3 text-left text-gray-400 font-medium">Type</th>
							<th class="px-4 py-3 text-right text-gray-400 font-medium">Amount</th>
							<th class="px-4 py-3 text-right text-gray-400 font-medium">Date</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-800">
							{#each data.transactions as tx (tx.id)}
							<tr class="hover:bg-gray-800/30">
								<td class="px-4 py-3">
										<a href={resolve('/color/[hex]', { hex: tx.color_hex })} class="flex items-center gap-2">
										<div 
											class="w-6 h-6 rounded"
											style="background-color: #{tx.color_hex};"
										></div>
										<span class="font-mono">#{tx.color_hex}</span>
									</a>
								</td>
								<td class="px-4 py-3 capitalize">{tx.type}</td>
								<td class="px-4 py-3 text-right">
									<span class={tx.type === 'sell' ? 'text-green-400' : 'text-red-400'}>
										{tx.type === 'sell' ? '+' : '-'}{tx.price}
									</span>
								</td>
								<td class="px-4 py-3 text-right text-gray-500">
									{new Date(tx.created_at).toLocaleDateString()}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="text-gray-500 text-center py-8">No transactions yet</p>
		{/if}
	</section>
</div>
