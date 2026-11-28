<script lang="ts">
	import Section from './Section.svelte';
	import SearchBar from '#lib/ui/SearchBar.svelte';
	import { Button } from '#shadcn/button/index.ts';
	import { normalize } from '#core/helper/strings.ts';
	import ResultList from '../../../recherche/ResultList.svelte';
	import type { FormattedArret } from '#core/dto/ginko/index.ts';
	import ResultCount from '../../../recherche/ResultCount.svelte';
	import { filterArretsByName } from '#core/helper/ginko/stops.ts';
	import GroupContent from '../../../recherche/GroupContent.svelte';
	import ChildrenDrawer from '../../../recherche/ChildrenDrawer.svelte';
	import { MapPin, CircleDotDashed, CircleAlert } from '@lucide/svelte';

	interface Props {
		arrets: FormattedArret[];
	}

	let { arrets }: Props = $props();

	let queryInput = $state('');
	let results = $derived.by(() => filterArretsByName(arrets, queryInput));
	let selectedArret = $state<FormattedArret | null>(null);
	let drawerOpen = $state(false);

	$inspect(results.length === 0 && normalize(queryInput).trim() !== '');

	function showChildren(arret: FormattedArret) {
		selectedArret = arret;
		drawerOpen = true;
	}
</script>

<Section title="Arrêts concernés" icon={MapPin}>
	<SearchBar placeholder="Rechercher" bind:value={queryInput} />

	{#if results.length === 0 && normalize(queryInput).trim() !== ''}
		<div class="py-10 text-center">
			<CircleDotDashed
				class="mx-auto mb-4 size-40 text-amber-600 dark:text-amber-400"
				stroke-width={1}
			/>
			<p class="text-center text-sm text-balance">
				Aucune station ne correspond à votre recherche.
			</p>
			<p class="mt-1 mb-4 text-center text-sm text-balance text-muted-foreground">
				Essayez autre chose ou vérifiez l'orthographe.
			</p>
			<Button onclick={() => (queryInput = '')} class="min-w-40">Effacer la saisie</Button>
		</div>
	{:else}
		{#if results.some((arret) => arret.intemperie)}
			<div
				class="my-2 grid grid-cols-[1fr_auto] gap-4 rounded-lg bg-red-200 p-4 text-sm text-red-600 dark:bg-red-950 dark:text-red-300"
			>
				<CircleAlert class="size-8" />
				<p>
					Attention : certaines stations sont impactées par les intempéries. Elles sont marquées par
					cet indicateur.
				</p>
			</div>
		{/if}

		{#if results.length === 1 && results[0].children?.length}
			<GroupContent arret={results[0]} />
		{:else if queryInput.trim() === ''}
			<ResultList {arrets} onchildren={showChildren} />
		{:else}
			<ResultCount count={results.length} class="mt-0" />
			<ResultList arrets={results} onchildren={showChildren} />
		{/if}
	{/if}
</Section>

<ChildrenDrawer bind:open={drawerOpen} arret={selectedArret} />
