<script lang="ts">
	import type { Component } from 'svelte';
	import { Button } from '#shadcn/button/index.ts';
	import type { Ligne } from '#core/dto/ginko/index.ts';

	interface Props {
		groups: { id: string; label: string; icon: Component; items: Ligne[] }[];
	}

	let { groups }: Props = $props();
</script>

{#if groups.length > 0}
	<nav aria-label="Navigation">
		<h2 class="mb-2 font-semibold">Navigation</h2>

		<ul class="-mx-4 grid">
			{#each groups as { id, label, icon: Icon, items } (id)}
				<li class="grid">
					<Button href="#{id}" class="m-0 h-auto justify-start px-4 py-3.5" variant="ghost">
						<Icon class="size-5 shrink-0 text-sky-600 dark:text-sky-400" />
						<span class="flex-1">{label}</span>
						<span
							class="-my-8 flex size-8 items-center justify-center rounded-4xl bg-sky-200 dark:bg-sky-900"
						>
							{items.length < 100 ? items.length : '+99'}
						</span>
					</Button>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
