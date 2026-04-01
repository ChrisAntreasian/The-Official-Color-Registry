<script lang="ts">
	import { getContrastColor, formatHex } from '$lib/utils/color';
	import { getColorPrice } from '$lib/config';
	import type { Color } from '$lib/types';

	interface Props {
		hex: string;
		name?: string | null;
		owner?: string | null;
		showPrice?: boolean;
		size?: 'sm' | 'md' | 'lg';
		href?: string;
	}

	let { hex, name = null, owner = null, showPrice = false, size = 'md', href }: Props = $props();

	const sizeClasses = {
		sm: 'h-24 text-xs',
		md: 'h-32 text-sm',
		lg: 'h-48 text-base'
	};

	let textColor = $derived(getContrastColor(hex));
	let formattedHex = $derived(formatHex(hex));
	let price = $derived(getColorPrice(hex));
</script>

{#snippet content()}
	<div
		class="flex flex-col justify-between rounded-xl p-4 transition-transform hover:scale-105 {sizeClasses[
			size
		]}"
		style="background-color: {formattedHex}; color: {textColor};"
	>
		<div class="flex items-start justify-between">
			<span class="font-mono font-bold opacity-90">{formattedHex}</span>
			{#if showPrice}
				<span class="rounded-full bg-black/20 px-2 py-0.5 text-xs font-medium">
					💰 {price}
				</span>
			{/if}
		</div>

		<div class="space-y-1">
			{#if name}
				<p class="truncate font-semibold" title={name}>"{name}"</p>
			{:else}
				<p class="italic opacity-60">Unnamed</p>
			{/if}

			{#if owner}
				<p class="text-xs opacity-75">@{owner}</p>
			{:else}
				<p class="text-xs opacity-75">Available</p>
			{/if}
		</div>
	</div>
{/snippet}

{#if href}
	<a {href} class="block">
		{@render content()}
	</a>
{:else}
	{@render content()}
{/if}
