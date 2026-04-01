<script lang="ts">
	import { invalidate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/stores';

	let { data } = $props();

	let mode = $state<'login' | 'signup'>('login');
	let email = $state('');
	let password = $state('');
	let username = $state('');
	let loading = $state(false);
	let error = $state('');

	const redirectTo = $derived($page.url.searchParams.get('redirectTo') || resolve('/dashboard'));

	async function handleSubmit(e: Event) {
		e.preventDefault();
		loading = true;
		error = '';

		try {
			if (mode === 'signup') {
				const { error: signUpError } = await data.supabase.auth.signUp({
					email,
					password,
					options: {
						data: { username }
					}
				});

				if (signUpError) throw signUpError;
				
				// Auto sign in after signup
				const { error: signInError } = await data.supabase.auth.signInWithPassword({
					email,
					password
				});

				if (signInError) throw signInError;
			} else {
				const { error: signInError } = await data.supabase.auth.signInWithPassword({
					email,
					password
				});

				if (signInError) throw signInError;
			}

			await invalidate('supabase:auth');
			window.location.assign(redirectTo.startsWith('/') ? redirectTo : resolve('/dashboard'));
		} catch (err) {
			error = err instanceof Error ? err.message : 'An error occurred';
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>{mode === 'login' ? 'Sign In' : 'Sign Up'} | The Official Color Registry</title>
</svelte:head>

<div class="max-w-md mx-auto mt-16">
	<div class="text-center mb-8">
		<h1 class="text-3xl font-bold mb-2">
			{mode === 'login' ? 'Welcome Back' : 'Join the Registry'}
		</h1>
		<p class="text-gray-400">
			{mode === 'login' ? 'Sign in to manage your colors' : 'Create an account to start claiming colors'}
		</p>
	</div>

	<div class="bg-gray-900 rounded-2xl p-8 border border-gray-800">
		{#if error}
			<div class="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
				{error}
			</div>
		{/if}

		<form onsubmit={handleSubmit} class="space-y-6">
			{#if mode === 'signup'}
				<div>
					<label for="username" class="block text-sm font-medium text-gray-300 mb-2">
						Username
					</label>
					<input
						type="text"
						id="username"
						bind:value={username}
						required
						minlength={3}
						maxlength={30}
						pattern="^[a-zA-Z0-9_]+$"
						class="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
						placeholder="coolcolorlover"
					/>
					<p class="mt-1 text-xs text-gray-500">3-30 characters, letters, numbers, underscores only</p>
				</div>
			{/if}

			<div>
				<label for="email" class="block text-sm font-medium text-gray-300 mb-2">
					Email
				</label>
				<input
					type="email"
					id="email"
					bind:value={email}
					required
					class="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
					placeholder="you@example.com"
				/>
			</div>

			<div>
				<label for="password" class="block text-sm font-medium text-gray-300 mb-2">
					Password
				</label>
				<input
					type="password"
					id="password"
					bind:value={password}
					required
					minlength={6}
					class="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
					placeholder="••••••••"
				/>
			</div>

			<button
				type="submit"
				disabled={loading}
				class="w-full py-3 px-4 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
			>
				{#if loading}
					<span class="inline-flex items-center gap-2">
						<svg class="animate-spin h-5 w-5" viewBox="0 0 24 24">
							<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" />
							<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
						</svg>
						Processing...
					</span>
				{:else}
					{mode === 'login' ? 'Sign In' : 'Create Account'}
				{/if}
			</button>
		</form>

		<div class="mt-6 text-center text-sm text-gray-400">
			{#if mode === 'login'}
				Don't have an account?
				<button
					type="button"
					onclick={() => { mode = 'signup'; error = ''; }}
					class="text-purple-400 hover:text-purple-300 font-medium"
				>
					Sign up
				</button>
			{:else}
				Already have an account?
				<button
					type="button"
					onclick={() => { mode = 'login'; error = ''; }}
					class="text-purple-400 hover:text-purple-300 font-medium"
				>
					Sign in
				</button>
			{/if}
		</div>
	</div>

	{#if mode === 'signup'}
		<p class="mt-6 text-center text-sm text-gray-500">
			You'll receive <span class="text-yellow-400 font-medium">💰 1,000 coins</span> to start claiming colors!
		</p>
	{/if}
</div>
