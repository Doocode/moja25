<script lang="ts">
	import type { Component } from 'svelte';
	import { Button } from '#shadcn/button/index.ts';

	interface Props {
		groups: { id: string; label: string; icon: Component }[];
	}

	let { groups }: Props = $props();
</script>

{#if groups.length > 0}
	<nav aria-label="Navigation">
		<h2 class="mb-2 font-semibold">Navigation</h2>

		<ul class="-mx-4 grid">
			{#each groups as { id, label, icon: Icon } (id)}
				<li class="grid">
					<Button href="#{id}" class="m-0 h-auto justify-start px-4 py-3.5" variant="ghost">
						<Icon class="size-5 shrink-0 text-sky-600 dark:text-sky-400" />
						{label}
					</Button>
				</li>
			{/each}
		</ul>
	</nav>
{/if}
