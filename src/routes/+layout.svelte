<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import Header from '$lib/components/Header.svelte';
	import { invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';

	let { children, data } = $props();

	// Derived state that stays in sync with data
	let user = $derived(data.user);
	let profile = $derived(data.profile);

	onMount(() => {
		const {
			data: { subscription }
		} = data.supabase.auth.onAuthStateChange(async (event, session) => {
			if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
				// Force full invalidation to refresh all data including profile
				await invalidateAll();
			}
		});

		return () => subscription.unsubscribe();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>The Official Color Registry</title>
	<meta
		name="description"
		content="Own, name, and trade hex colors. The internet's most authoritative color naming authority."
	/>
</svelte:head>

<div class="min-h-screen bg-gray-950 text-white">
	<Header {user} {profile} />
	<main class="container mx-auto px-4 py-8">
		{@render children()}
	</main>
</div>
