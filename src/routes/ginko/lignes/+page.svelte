<script lang="ts">
	import ViewMode from './ViewMode.svelte';
	import { getTypologie } from './typologies';
	import Navigation from './Navigation.svelte';
	import GroupLignes from './GroupLignes.svelte';
	import SearchBar from '#lib/ui/SearchBar.svelte';
	import { normalize } from '#core/helper/strings.ts';
	import type { Ligne } from '#core/dto/ginko/index.ts';

	interface Props {
		data: {
			lignes: Ligne[];
		};
	}

	let { data }: Props = $props();

	let lignes = $derived(data.lignes);
	let viewmode: 'grid' | 'list' = $state('grid');
	let queryInput = $state('');

	let filteredLines = $derived.by(() => {
		const terms = normalize(queryInput).split(/\s+/).filter(Boolean);
		if (terms.length === 0) return lignes;
		return lignes.filter((l) => {
			const haystack = normalize(`${l.numLignePublic} ${l.libellePublic}`);
			return terms.every((t) => haystack.includes(t));
		});
	});

	let groups = $derived(
		Object.entries(
			Object.groupBy(
				[...filteredLines].sort(
					(a, b) =>
						a.typologie - b.typologie ||
						a.numLignePublic.localeCompare(b.numLignePublic, 'fr', { numeric: true })
				),
				(l) => l.typologie
			)
		).map(([typologie, items]) => ({
			id: `groupe-lignes-${typologie}`,
			...getTypologie(Number(typologie)),
			items: items ?? []
		}))
	);
</script>

<svelte:head>
	<title>Ligne de bus et de tram</title>
</svelte:head>

<main class="container m-auto p-4 pb-22">
	<header class="mb-4 grid flex-col gap-1 sm:flex sm:flex-row sm:items-center sm:justify-between">
		<h1 class="text-2xl leading-none font-black text-balance">
			Lignes <span class="font-light text-sky-700 dark:text-sky-300">du réseau</span>
		</h1>

		<div class="flex items-center justify-end gap-1">
			<ViewMode bind:viewmode />
		</div>
	</header>

	<div class="grid items-start gap-8 md:grid-cols-[18rem_minmax(0,1fr)]">
		<div class="top-4 grid gap-4 md:sticky">
			<SearchBar bind:value={queryInput} />
			<Navigation {groups} />
		</div>
		<div
			class="grid min-w-0 gap-8 {groups.length === 0 ? 'md:col-span-2' : ''}"
			class:max-w-lg={viewmode === 'list'}
		>
			{#each groups as { id, icon, label, items } (id)}
				<GroupLignes {id} {icon} {label} {items} {viewmode} />
			{:else}
				<p class="text-center text-muted-foreground">Aucune ligne ne correspond à la recherche.</p>
			{/each}
		</div>
	</div>
</main>
