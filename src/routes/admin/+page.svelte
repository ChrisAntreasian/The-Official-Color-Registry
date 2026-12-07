<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	interface AdminUser {
		username: string;
		balance: number;
		badges_count: number;
	}

	interface AuditEntry {
		action_type: string;
		description: string;
	}

	// Placeholder data until ticket 004 wires real loads; stay graceful on empty/undefined.
	const adminUsers = $derived((data.adminUsers ?? []) as AdminUser[]);
	const auditLog = $derived((data.auditLog ?? []) as AuditEntry[]);
	const totalBalance = $derived(adminUsers.reduce((s, u) => s + (u.balance ?? 0), 0));

	const formatCurrency = (amount: number): string => `$${Math.floor(amount)}`;
</script>

<main class="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="mb-2 text-3xl font-bold text-white">🛡️ Admin Panel</h1>
			<p class="text-gray-400">Manage economy and monitor activity</p>
		</div>

		<div class="rounded-xl border border-gray-700 bg-gray-800 p-4">
			<p class="mb-1 text-sm text-gray-400">Total Platform Balance (Monitored)</p>
			<p class="text-2xl font-bold text-green-400">{formatCurrency(totalBalance)}</p>
		</div>
	</div>

	<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
		<div class="rounded-xl border border-gray-700 bg-gray-800 p-5">
			<span class="text-3xl">💸</span>
			<h2 class="mt-2 font-bold text-white">Fine User</h2>
			<button
				class="mt-4 rounded-lg bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700"
				>Take Action</button
			>
		</div>

		<div class="rounded-xl border border-gray-700 bg-gray-800 p-5">
			<span class="text-3xl">💰</span>
			<h2 class="mt-2 font-bold text-white">Reward User</h2>
			<button
				class="mt-4 rounded-lg bg-green-600 px-3 py-1 text-sm font-medium text-white hover:bg-green-700"
				>Take Action</button
			>
		</div>

		<div class="rounded-xl border border-gray-700 bg-gray-800 p-5">
			<span class="text-3xl">📋</span>
			<h2 class="mt-2 font-bold text-white">Audit Log</h2>
			<button
				class="mt-4 rounded-lg bg-yellow-600 px-3 py-1 text-sm font-medium text-white hover:bg-yellow-700"
				>View Log</button
			>
		</div>

		<div class="rounded-xl border border-gray-700 bg-gray-800 p-5">
			<span class="text-3xl">👥</span>
			<h2 class="mt-2 font-bold text-white">Users</h2>
			<button
				class="mt-4 rounded-lg bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-700"
				>List Users</button
			>
		</div>
	</div>

	{#if auditLog.length > 0}
		<section class="mt-6 rounded-xl border border-gray-700 bg-gray-800 p-6">
			<h2 class="mb-4 flex items-center gap-3 text-xl font-bold text-white">📋 Audit Log</h2>
			<div class="max-h-96 space-y-3 overflow-y-auto pr-2">
				{#each auditLog as entry, i (i)}
					<div class="rounded-lg border border-gray-700 bg-gray-900 p-4">
						<span class="rounded bg-gray-700 px-2 py-1 text-xs text-gray-300 capitalize"
							>{entry.action_type}</span
						>
						<p class="mt-2 text-sm text-gray-300">{entry.description}</p>
					</div>
				{/each}
			</div>
		</section>
	{/if}

	{#if adminUsers.length > 0}
		<section class="mt-6 rounded-xl border border-gray-700 bg-gray-800 p-6">
			<h2 class="mb-4 flex items-center gap-3 text-xl font-bold text-white">
				👥 Admin Users ({adminUsers.length})
			</h2>
			{#each adminUsers as user, i (i)}
				<div class="mb-3 rounded-lg border border-gray-700 bg-gray-900 p-4">
					<h3 class="font-bold text-white">@{user.username}</h3>
					<p class="mb-2 text-sm text-gray-400">{user.balance} 💰</p>
					<p class="mt-2 text-xs text-gray-500">{user.badges_count} badges</p>
				</div>
			{/each}
		</section>
	{/if}
</main>

<style>
	main {
		max-width: 100%;
	}
</style>
