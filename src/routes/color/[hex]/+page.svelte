<script lang="ts">
	import { getContrastColor, formatHex, hexToRgb, hexToHsl } from '$lib/utils/color';
	import { getColorPrice, MAX_COLOR_NAME_LENGTH } from '$lib/config';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';

	let { data } = $props();

	let isEditing = $state(false);
	let newName = $derived(data.color?.name || '');
	let saving = $state(false);
	let error = $state('');

	let isOwner = $derived(data.user?.id === data.color?.owner_id);
	let textColor = $derived(getContrastColor(data.hex));
	let rgb = $derived(hexToRgb(data.hex));
	let hsl = $derived(hexToHsl(data.hex));
	let price = $derived(getColorPrice(data.hex));
	let owner = $derived(data.color?.users?.username || null);

	function goToPicker(hex: string) {
		window.location.assign(`${resolve('/picker')}?color=${encodeURIComponent(hex)}`);
	}

	function goToLogin(hex: string) {
		window.location.assign(`${resolve('/login')}?redirectTo=${encodeURIComponent(resolve('/color/[hex]', { hex }))}`);
	}

	async function saveName() {
		if (!data.user || !isOwner) return;

		saving = true;
		error = '';

		try {
			const { data: result, error: rpcError } = await data.supabase
				.rpc('rename_color', {
					p_user_id: data.user.id,
					p_hex_value: data.hex,
					p_new_name: newName.trim() || null
				});

			if (rpcError) throw rpcError;
			if (!result.success) throw new Error(result.error);

			await invalidateAll();
			isEditing = false;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to save name';
		} finally {
			saving = false;
		}
	}

	async function listForSale() {
		// TODO: Implement listing modal
		alert('Marketplace listing coming soon!');
	}

	function copyToClipboard(text: string) {
		navigator.clipboard.writeText(text);
	}
</script>

<svelte:head>
	<title>{data.color?.name || formatHex(data.hex)} | The Official Color Registry</title>
	<meta name="theme-color" content="#{data.hex}" />
</svelte:head>

<div class="max-w-4xl mx-auto space-y-8">
	<!-- Color Display -->
	<div 
		class="aspect-video rounded-3xl flex items-center justify-center shadow-2xl relative overflow-hidden"
		style="background-color: #{data.hex}; color: {textColor};"
	>
		<div class="text-center z-10">
			{#if data.color?.name}
				<p class="text-2xl sm:text-4xl font-bold mb-4">"{data.color.name}"</p>
			{:else if data.color}
				<p class="text-xl sm:text-2xl italic opacity-60 mb-4">Unnamed</p>
			{:else}
				<p class="text-xl sm:text-2xl opacity-60 mb-4">Unclaimed</p>
			{/if}
			<p class="text-4xl sm:text-6xl font-mono font-black">{formatHex(data.hex)}</p>
		</div>

		{#if price > 100}
			<div class="absolute top-4 right-4 px-4 py-2 bg-black/30 backdrop-blur rounded-full text-sm font-medium">
				✨ Premium Color
			</div>
		{/if}
	</div>

	<div class="grid md:grid-cols-2 gap-8">
		<!-- Info Panel -->
		<div class="space-y-6">
			<div class="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
				<h2 class="text-lg font-bold">Color Information</h2>
				
				<div class="grid grid-cols-2 gap-4 text-sm">
					<div>
						<p class="text-gray-500">Hex</p>
						<button 
							onclick={() => copyToClipboard(formatHex(data.hex))}
							class="font-mono font-bold hover:text-purple-400 transition-colors"
							title="Click to copy"
						>
							{formatHex(data.hex)} 📋
						</button>
					</div>
					<div>
						<p class="text-gray-500">RGB</p>
						<button 
							onclick={() => copyToClipboard(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)}
							class="font-mono hover:text-purple-400 transition-colors"
							title="Click to copy"
						>
							{rgb.r}, {rgb.g}, {rgb.b}
						</button>
					</div>
					<div>
						<p class="text-gray-500">HSL</p>
						<p class="font-mono">{hsl.h}°, {hsl.s}%, {hsl.l}%</p>
					</div>
					<div>
						<p class="text-gray-500">Price</p>
						<p class="font-bold text-yellow-400">💰 {price}</p>
					</div>
				</div>
			</div>

			<!-- Ownership -->
			{#if data.color}
				<div class="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
					<h2 class="text-lg font-bold">Ownership</h2>
					
					<div class="flex items-center gap-4">
						<div class="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xl font-bold">
							{owner?.charAt(0).toUpperCase() || '?'}
						</div>
						<div>
							{#if owner}
								<a href={resolve('/user/[username]', { username: owner })} class="font-bold text-lg hover:text-purple-400 transition-colors">
									@{owner}
								</a>
							{/if}
							<p class="text-sm text-gray-500">
								Claimed {new Date(data.color.created_at).toLocaleDateString()}
							</p>
						</div>
					</div>

					{#if data.color.is_rented && data.color.rental_expires}
						<div class="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-yellow-400 text-sm">
							⏰ Rented until {new Date(data.color.rental_expires).toLocaleTimeString()}
						</div>
					{/if}

					{#if data.listing}
						<div class="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
							<p class="text-green-400 font-medium mb-2">🏷️ Listed for sale</p>
							<p class="text-2xl font-bold">💰 {data.listing.price}</p>
							{#if data.user && data.user.id !== data.color.owner_id}
								<button class="mt-3 w-full py-2 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors">
									Buy Now
								</button>
							{/if}
						</div>
					{/if}
				</div>
			{:else}
				<div class="bg-gray-900 rounded-xl p-6 border border-gray-800 text-center">
					<p class="text-lg mb-4">This color is available!</p>
					{#if data.user}
						<button
							onclick={() => goToPicker(data.hex)}
							type="button"
							class="inline-block px-6 py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200 transition-colors"
						>
							Claim for 💰 {price}
						</button>
					{:else}
						<button
							onclick={() => goToLogin(data.hex)}
							type="button"
							class="inline-block px-6 py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200 transition-colors"
						>
							Sign in to Claim for 💰 {price}
						</button>
					{/if}
				</div>
			{/if}
		</div>

		<!-- Actions Panel -->
		<div class="space-y-6">
			{#if isOwner}
				<div class="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
					<h2 class="text-lg font-bold">Name Your Color</h2>

					{#if error}
						<div class="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
							{error}
						</div>
					{/if}

					{#if isEditing}
						<div class="space-y-4">
							<textarea
								bind:value={newName}
								maxlength={MAX_COLOR_NAME_LENGTH}
								placeholder="Give this color a name..."
								class="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
								rows={3}
							></textarea>
							<p class="text-xs text-gray-500 text-right">
								{newName.length}/{MAX_COLOR_NAME_LENGTH}
							</p>
							<div class="flex gap-2">
								<button
									onclick={saveName}
									disabled={saving}
									class="flex-1 py-2 bg-purple-500 text-white font-bold rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
								>
									{saving ? 'Saving...' : 'Save Name'}
								</button>
								<button
									onclick={() => { isEditing = false; newName = data.color?.name || ''; }}
									class="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
								>
									Cancel
								</button>
							</div>
						</div>
					{:else}
						<button
							onclick={() => isEditing = true}
							class="w-full py-3 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors border border-gray-700"
						>
							{data.color?.name ? 'Edit Name' : 'Add a Name'} ✏️
						</button>
					{/if}
				</div>

				<div class="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
					<h2 class="text-lg font-bold">Marketplace</h2>
					
					{#if data.listing}
						<p class="text-gray-400">Currently listed for 💰 {data.listing.price}</p>
						<button class="w-full py-3 bg-red-500/20 text-red-400 font-medium rounded-lg hover:bg-red-500/30 transition-colors border border-red-500/30">
							Remove Listing
						</button>
					{:else}
						<button
							onclick={listForSale}
							class="w-full py-3 bg-green-500/20 text-green-400 font-medium rounded-lg hover:bg-green-500/30 transition-colors border border-green-500/30"
						>
							List for Sale 💰
						</button>
					{/if}
				</div>
			{/if}

			<!-- History -->
			{#if data.transactions.length > 0}
				<div class="bg-gray-900 rounded-xl p-6 border border-gray-800 space-y-4">
					<h2 class="text-lg font-bold">History</h2>
					
					<div class="space-y-3">
						{#each data.transactions as tx (tx.id)}
							<div class="flex items-center justify-between text-sm">
								<div>
									<span class="capitalize text-gray-400">{tx.type}</span>
									{#if tx.type !== 'claim'}
										<span class="text-gray-600">→</span>
									{/if}
									{#if tx.to_user_profile?.username}
										<a href={resolve('/user/[username]', { username: tx.to_user_profile.username })} class="text-purple-400 hover:text-purple-300">
											@{tx.to_user_profile.username}
										</a>
									{/if}
								</div>
								<div class="text-right">
									<p class="text-yellow-400">💰 {tx.price}</p>
									<p class="text-xs text-gray-600">{new Date(tx.created_at).toLocaleDateString()}</p>
								</div>
							</div>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	</div>
</div>
