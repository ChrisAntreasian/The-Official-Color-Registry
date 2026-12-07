<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	interface AdminUser {
		id: string;
		username: string;
		balance: number;
		is_admin: boolean;
	}

	interface AuditEntry {
		id: string;
		action_type: string;
		description: string;
		timestamp: string;
	}

	const adminUsers = $derived((data.adminUsers ?? []) as AdminUser[]);
	const auditLog = $derived((data.auditLog ?? []) as AuditEntry[]);
	const usersError = $derived((data.usersError as string | undefined) ?? undefined);
	const auditError = $derived((data.auditError as string | undefined) ?? undefined);

	let feedback = $state<{ ok: boolean; text: string } | null>(null);

	function formatCurrency(amount: number): string {
		return `$${Math.floor(amount)}`;
	}

	function formatTimestamp(timestamp: string): string {
		return new Date(timestamp).toLocaleString();
	}

	// Custom enhance that keeps the default behavior (reset on success +
	// invalidateAll, which re-runs the load and refreshes users/audit log)
	// while surfacing the action's success/error message on the page.
	// Passed as the submit function: <form use:enhance={withFeedback}>.
	const withFeedback: SubmitFunction =
		() =>
		async ({ result, update }) => {
			if ((result.type === 'success' || result.type === 'failure') && result.data) {
				const payload = result.data as { ok?: boolean; message?: string; error?: string };
				feedback =
					result.type === 'success' && payload.ok
						? { ok: true, text: payload.message ?? 'Done.' }
						: { ok: false, text: payload.error ?? 'Something went wrong.' };
			}

			await update({ reset: result.type === 'success' });
		};

	const totalBalance = $derived(adminUsers.reduce((sum, user) => sum + (user.balance ?? 0), 0));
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

	{#if usersError}
		<div class="rounded-xl border border-red-700 bg-red-950 p-4 text-sm text-red-300" role="alert">
			<p class="font-bold">Could not load users</p>
			<p>{usersError}</p>
		</div>
	{/if}

	{#if auditError}
		<div class="rounded-xl border border-red-700 bg-red-950 p-4 text-sm text-red-300" role="alert">
			<p class="font-bold">Could not load audit log</p>
			<p>{auditError}</p>
		</div>
	{/if}

	{#if feedback}
		<div
			class="rounded-xl border p-4 text-sm {feedback.ok
				? 'border-green-700 bg-green-950 text-green-300'
				: 'border-red-700 bg-red-950 text-red-300'}"
			role="status"
		>
			{feedback.text}
		</div>
	{/if}

	<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
		<form
			method="POST"
			action="?/fine"
			use:enhance={withFeedback}
			class="space-y-3 rounded-xl border border-gray-700 bg-gray-800 p-5"
		>
			<h2 class="flex items-center gap-2 font-bold text-white"><span>💸</span> Fine User</h2>

			<label class="block text-sm text-gray-400">
				User
				<select name="user_id" required class="mt-1 w-full rounded-lg bg-gray-900 text-white">
					{#each adminUsers as user (user.id)}
						<option value={user.id}>@{user.username} ({formatCurrency(user.balance)})</option>
					{/each}
				</select>
			</label>

			<label class="block text-sm text-gray-400">
				Amount
				<input
					name="amount"
					type="number"
					min="1"
					step="1"
					required
					placeholder="Credits to deduct"
					class="mt-1 w-full rounded-lg bg-gray-900 text-white"
				/>
			</label>

			<label class="block text-sm text-gray-400">
				Reason
				<input
					name="reason"
					type="text"
					required
					placeholder="Recorded in the audit log"
					class="mt-1 w-full rounded-lg bg-gray-900 text-white"
				/>
			</label>

			<button
				type="submit"
				class="rounded-lg bg-red-600 px-3 py-1 text-sm font-medium text-white hover:bg-red-700"
				>Fine user</button
			>
		</form>

		<form
			method="POST"
			action="?/reward"
			use:enhance={withFeedback}
			class="space-y-3 rounded-xl border border-gray-700 bg-gray-800 p-5"
		>
			<h2 class="flex items-center gap-2 font-bold text-white"><span>💰</span> Reward User</h2>

			<label class="block text-sm text-gray-400">
				User
				<select name="user_id" required class="mt-1 w-full rounded-lg bg-gray-900 text-white">
					{#each adminUsers as user (user.id)}
						<option value={user.id}>@{user.username} ({formatCurrency(user.balance)})</option>
					{/each}
				</select>
			</label>

			<label class="block text-sm text-gray-400">
				Amount
				<input
					name="amount"
					type="number"
					min="1"
					step="1"
					required
					placeholder="Credits to grant"
					class="mt-1 w-full rounded-lg bg-gray-900 text-white"
				/>
			</label>

			<label class="block text-sm text-gray-400">
				Reason
				<input
					name="reason"
					type="text"
					required
					placeholder="Recorded in the audit log"
					class="mt-1 w-full rounded-lg bg-gray-900 text-white"
				/>
			</label>

			<button
				type="submit"
				class="rounded-lg bg-green-600 px-3 py-1 text-sm font-medium text-white hover:bg-green-700"
				>Reward user</button
			>
		</form>
	</div>

	<section class="mt-6 rounded-xl border border-gray-700 bg-gray-800 p-6">
		<h2 class="mb-4 flex items-center gap-3 text-xl font-bold text-white">📋 Audit Log</h2>
		{#if auditLog.length === 0}
			<p class="text-sm text-gray-500">No audit entries yet.</p>
		{:else}
			<div class="max-h-96 space-y-3 overflow-y-auto pr-2">
				{#each auditLog as entry, i (entry.id ?? i)}
					<div class="rounded-lg border border-gray-700 bg-gray-900 p-4">
						<div class="flex items-center gap-3">
							<span class="rounded bg-gray-700 px-2 py-1 text-xs text-gray-300 capitalize"
								>{entry.action_type}</span
							>
							<span class="text-xs text-gray-500">{formatTimestamp(entry.timestamp)}</span>
						</div>
						<p class="mt-2 text-sm text-gray-300">{entry.description}</p>
					</div>
				{/each}
			</div>
		{/if}
	</section>

	<section class="mt-6 rounded-xl border border-gray-700 bg-gray-800 p-6">
		<h2 class="mb-4 flex items-center gap-3 text-xl font-bold text-white">
			👥 Users ({adminUsers.length})
		</h2>
		{#if adminUsers.length === 0}
			<p class="text-sm text-gray-500">No users to display.</p>
		{:else}
			{#each adminUsers as user (user.id)}
				<div class="mb-3 rounded-lg border border-gray-700 bg-gray-900 p-4">
					<div class="flex items-center gap-2">
						<h3 class="font-bold text-white">@{user.username}</h3>
						{#if user.is_admin}
							<span class="rounded bg-blue-900 px-2 py-0.5 text-xs text-blue-300">admin</span>
						{/if}
					</div>
					<p class="mb-2 text-sm text-gray-400">{user.balance} 💰</p>
				</div>
			{/each}
		{/if}
	</section>
</main>

<style>
	main {
		max-width: 100%;
	}
</style>
