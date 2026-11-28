<script lang="ts">
	import { page } from '$app/state';
	import ResultList from './ResultList.svelte';
	import ResultCount from './ResultCount.svelte';
	import GroupContent from './GroupContent.svelte';
	import SearchBar from '#lib/ui/SearchBar.svelte';
	import { Button } from '#shadcn/button/index.ts';
	import { normalize } from '#core/helper/strings.ts';
	import ChildrenDrawer from './ChildrenDrawer.svelte';
	import type { FormattedArret } from '#core/dto/ginko/index.ts';
	import { filterArretsByName } from '#core/helper/ginko/stops.ts';
	import { BusFront, CircleAlert, CircleDotDashed, TextCursorInput } from '@lucide/svelte';

	interface Props {
		data: {
			arrets: FormattedArret[];
		};
	}

	let { data }: Props = $props();

	// Initialize from the "q" URL parameter
	let queryInput = $state(page.url.searchParams.get('q') ?? '');
	let selectedArret = $state<FormattedArret | null>(null);
	let drawerOpen = $state(false);

	function showChildren(arret: FormattedArret) {
		selectedArret = arret;
		drawerOpen = true;
	}

	let results = $derived.by(() => filterArretsByName(data.arrets, queryInput));
</script>

<svelte:head>
	<title>Rechercher une station</title>
</svelte:head>

<header class="container m-auto flex max-w-lg flex-col gap-4 p-4 pb-8 sm:py-8 md:py-14">
	<p class="flex items-center gap-2 text-2xl font-medium text-sky-700 dark:text-sky-300">
		<BusFront class="size-7" />
		<span>Bus & tram</span>
	</p>

	<h1 class="text-4xl leading-none font-black text-balance">
		Rechercher <span class="font-light text-sky-700 dark:text-sky-300">une station</span>
	</h1>
</header>

<div class="m-auto max-w-xl px-4">
	<SearchBar
		class="md:rounded-full md:py-4"
		placeholder="Nom de la station"
		bind:value={queryInput}
	/>
</div>

<main class="container m-auto max-w-lg p-4 pt-0">
	{#if normalize(queryInput).trim() === ''}
		<div class="py-10 text-center">
			<TextCursorInput class="mx-auto mb-4 size-40" stroke-width={1} />
			<p class="text-center text-sm text-balance text-muted-foreground">
				Saisissez le nom d'une station de bus ou de tram pour démarrer la recherche.
			</p>
		</div>
	{:else if results.length === 0}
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
		<ResultCount count={results.length} />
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
		{:else}
			<ResultList arrets={results} onchildren={showChildren} />
		{/if}
	{/if}
</main>

<ChildrenDrawer bind:open={drawerOpen} arret={selectedArret} />
