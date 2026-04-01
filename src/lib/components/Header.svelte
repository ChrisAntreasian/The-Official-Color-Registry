<script lang="ts">
	import { APP_NAME } from '$lib/config';
	import type { User } from '@supabase/supabase-js';

	interface Props {
		user: User | null;
		profile: { id: string; username: string; balance: number } | null;
	}

	let { user, profile }: Props = $props();
</script>

<header class="sticky top-0 z-50 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
	<div class="container mx-auto px-4">
		<nav class="flex h-16 items-center justify-between">
			<!-- Logo -->
			<a
				href="/"
				class="flex items-center gap-2 text-xl font-bold transition-colors hover:text-gray-300"
			>
				<span class="text-2xl">🎨</span>
				<span class="hidden sm:inline">{APP_NAME}</span>
				<span class="sm:hidden">TCR</span>
			</a>

			<!-- Navigation Links -->
			<div class="flex items-center gap-1 sm:gap-2">
				<a
					href="/picker"
					class="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
				>
					Picker
				</a>
				<a
					href="/gallery"
					class="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
				>
					Gallery
				</a>
				<a
					href="/market"
					class="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
				>
					Market
				</a>
			</div>

			<!-- Auth / Balance -->
			<div class="flex items-center gap-3">
				{#if user && profile}
					<div class="flex items-center gap-2 rounded-full bg-gray-800 px-3 py-1.5 text-sm">
						<span class="text-yellow-400">💰</span>
						<span class="font-medium">{profile.balance.toLocaleString()}</span>
					</div>
					<a
						href="/dashboard"
						class="rounded-lg px-3 py-2 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800 hover:text-white"
					>
						@{profile.username}
					</a>
				{:else}
					<a
						href="/login"
						class="rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-200"
					>
						Sign In
					</a>
				{/if}
			</div>
		</nav>
	</div>
</header>
