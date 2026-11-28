<script lang="ts">
	import { resolve } from '$app/paths';
	import { MapPin } from '@lucide/svelte';
	import Section from './Section.svelte';
	import type { Arret } from '#core/dto/ginko/index.ts';

	interface Props {
		arrets: Arret[];
		groupDuplicate?: boolean;
	}

	let { arrets, groupDuplicate = false }: Props = $props();
</script>

<Section title="Arrêts concernés" icon={MapPin}>
	<ul class="flex flex-wrap gap-0.75">
		{#each arrets as arret (arret.id)}
			{@const link = resolve(`/ginko/station/[id]`, { id: arret.id })}
			<li>
				<a
					class="inline-flex items-center gap-1 rounded-md border px-2.25 py-1.5 text-sm hover:border-input hover:bg-secondary active:bg-primary active:text-primary-foreground"
					href={groupDuplicate ? link + `?nom=${arret.nom}` : link}
				>
					<MapPin class="size-4" />
					{arret.nom}
				</a>
			</li>
		{/each}
	</ul>
</Section>
