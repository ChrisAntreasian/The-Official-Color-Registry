<script lang="ts">
	import ColorPicker from '$lib/components/ColorPicker.svelte';
	import { getColorPrice } from '$lib/config';
	import { formatHex } from '$lib/utils/color';
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';

	let { data } = $props();

	let selectedHex = $state('FF5733');
	let loading = $state(false);
	let error = $state('');
	let colorStatus = $state<'available' | 'owned' | 'checking'>('checking');
	let ownerUsername = $state<string | null>(null);

	// Check for color in URL query param on mount
	onMount(() => {
		const colorParam = $page.url.searchParams.get('color');
		if (colorParam) {
			// Remove # if present and validate hex
			const cleanHex = colorParam.replace('#', '').toUpperCase();
			if (/^[0-9A-F]{6}$/i.test(cleanHex)) {
				selectedHex = cleanHex;
			}
		}
	});

	// Check color status when hex changes
	$effect(() => {
		checkColorStatus(selectedHex);
	});

	async function checkColorStatus(hex: string) {
		colorStatus = 'checking';
		ownerUsername = null;

		const { data: color } = await data.supabase
			.from('colors')
			.select('hex, owner_id, users(username)')
			.eq('hex', hex.toUpperCase())
			.single();

		if (color) {
			colorStatus = 'owned';
			ownerUsername = color.users?.[0]?.username || 'Unknown';
		} else {
			colorStatus = 'available';
		}
	}

	function goToLogin() {
		window.location.assign(`${resolve('/login')}?redirectTo=${encodeURIComponent(resolve('/picker'))}`);
	}

	async function claimColor() {
		if (!data.user) {
			goToLogin();
			return;
		}

		loading = true;
		error = '';

		try {
			const { data: result, error: rpcError } = await data.supabase
				.rpc('claim_color', {
					user_id: data.user.id,
					hex_value: selectedHex.toUpperCase()
				});

			if (rpcError) throw rpcError;

			if (!result.success) {
				throw new Error(result.error);
			}

			// Refresh data and navigate to color page
			await invalidateAll();
			goto(resolve('/color/[hex]', { hex: selectedHex.toUpperCase() }));
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to claim color';
		} finally {
			loading = false;
		}
	}

	let price = $derived(getColorPrice(selectedHex));
	let canAfford = $derived(data.profile ? data.profile.balance >= price : false);
</script>

<svelte:head>
	<title>Color Picker | The Official Color Registry</title>
</svelte:head>

<div class="max-w-2xl mx-auto space-y-8">
	<div class="text-center">
		<h1 class="text-3xl font-bold mb-2">Claim a Color</h1>
		<p class="text-gray-400">Pick any color from 16.7 million possibilities</p>
	</div>

	<ColorPicker bind:value={selectedHex} />

	<!-- Status & Action -->
	<div class="space-y-4">
		{#if error}
			<div class="p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400">
				{error}
			</div>
		{/if}

		{#if colorStatus === 'checking'}
			<div class="text-center py-4 text-gray-400">
				Checking availability...
			</div>
		{:else if colorStatus === 'owned'}
			<div class="p-6 bg-gray-900 rounded-xl border border-gray-800 text-center">
				<p class="text-lg mb-2">
					<span class="font-mono font-bold">{formatHex(selectedHex)}</span> is already owned
				</p>
				<p class="text-gray-400 mb-4">
					Owned by <a href={resolve('/user/[username]', { username: ownerUsername || 'unknown' })} class="text-purple-400 hover:text-purple-300">@{ownerUsername}</a>
				</p>
				<a
					href={resolve('/color/[hex]', { hex: selectedHex.toUpperCase() })}
					class="inline-block px-6 py-3 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
				>
					View Color →
				</a>
			</div>
		{:else if !data.user}
			<div class="p-6 bg-gray-900 rounded-xl border border-gray-800 text-center">
				<p class="text-lg mb-4">Sign in to claim this color</p>
				<button
					onclick={goToLogin}
					type="button"
					class="inline-block px-8 py-4 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200 transition-colors"
				>
					Sign In to Claim
				</button>
			</div>
		{:else if !canAfford}
			<div class="p-6 bg-gray-900 rounded-xl border border-gray-800 text-center">
				<p class="text-lg mb-2 text-red-400">Insufficient balance</p>
				<p class="text-gray-400">
					You need <span class="text-yellow-400 font-bold">💰 {price}</span> but only have 
					<span class="font-bold">💰 {data.profile?.balance}</span>
				</p>
			</div>
		{:else}
			<button
				onclick={claimColor}
				disabled={loading}
				class="w-full py-4 px-8 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-lg rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
			>
				{#if loading}
					<span class="inline-flex items-center gap-2">
						<svg class="animate-spin h-5 w-5" viewBox="0 0 24 24">
							<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
							<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
						</svg>
						Claiming...
					</span>
				{:else}
					Claim {formatHex(selectedHex)} for 💰 {price}
				{/if}
			</button>
			<p class="text-center text-sm text-gray-500">
				Your balance after: 💰 {(data.profile?.balance || 0) - price}
			</p>
		{/if}
	</div>

	<!-- Quick picks -->
	<div class="space-y-4">
		<h3 class="text-lg font-medium text-gray-400">Popular Colors</h3>
		<div class="flex flex-wrap gap-2">
			{#each ['FF0000', '00FF00', '0000FF', 'FFFF00', 'FF00FF', '00FFFF', '000000', 'FFFFFF', 'C0FFEE', 'BADA55'] as hex (hex)}
				<button
					onclick={() => selectedHex = hex}
					class="w-12 h-12 rounded-lg border-2 transition-all hover:scale-110"
					class:border-white={selectedHex === hex}
					class:border-transparent={selectedHex !== hex}
					style="background-color: #{hex};"
					title="#{hex}"
				>
					<span class="sr-only">#{hex}</span>
				</button>
			{/each}
		</div>
	</div>
</div>
