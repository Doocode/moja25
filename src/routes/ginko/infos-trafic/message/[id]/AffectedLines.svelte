<script lang="ts">
	import { resolve } from '$app/paths';
	import { Route } from '@lucide/svelte';
	import Section from './Section.svelte';
	import { BadgeLigne } from '#lib/ui/ginko/index.ts';
	import type { Ligne } from '#core/dto/ginko/index.ts';

	interface Props {
		lignes: Ligne[];
	}

	let { lignes }: Props = $props();
</script>

<Section title="Lignes concernées" icon={Route}>
	<ul class="flex flex-wrap gap-1">
		{#each lignes as ligne (ligne.id)}
			<li>
				<a
					href={resolve('/ginko/lignes/[idLigne]', { idLigne: ligne.id })}
					title={ligne.libellePublic}
				>
					<BadgeLigne {ligne} class="tabular-nums dark:shadow-none!" />
				</a>
			</li>
		{/each}
	</ul>
</Section>
