<script lang="ts">
	import { onMount } from 'svelte';
	import ViewMode from './ViewMode.svelte';
	import { ArrowLeft } from '@lucide/svelte';
	import { getTypologie } from './typologies';
	import Navigation from './Navigation.svelte';
	import GroupLignes from './GroupLignes.svelte';
	import SearchBar from '#lib/ui/SearchBar.svelte';
	import { Button } from '#shadcn/button/index.ts';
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
	let currentHash = $state('');

	function updateHash() {
		currentHash = window.location.hash.slice(1);
	}

	onMount(updateHash);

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
	let selectedGroup = $derived(groups.find((group) => group.id === currentHash));
</script>

<svelte:window onhashchange={updateHash} />

<svelte:head>
	<title>Ligne de bus et de tram</title>
</svelte:head>

<main class="container m-auto p-4 pb-22">
	<header class="mb-4 flex flex-row items-center justify-between gap-1 md:mt-8 md:mb-6">
		<h1 class="text-2xl leading-none font-black text-balance sm:text-4xl">
			Lignes <span class="hidden font-light text-sky-700 sm:inline dark:text-sky-300"
				>du réseau</span
			>
		</h1>

		<div class="flex items-center justify-end gap-1">
			<ViewMode bind:viewmode />
		</div>
	</header>

	<div class="mx-auto grid items-start gap-6 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-12">
		<div
			id="navigation-panr"
			class={{
				'top-4 gap-4 md:sticky md:grid': true,
				hidden: selectedGroup,
				grid: !selectedGroup
			}}
		>
			<SearchBar bind:value={queryInput} />
			<Navigation {groups} />
		</div>

		<div
			class={{
				'min-w-0 gap-8 md:grid': true,
				grid: selectedGroup || groups.length === 0,
				hidden: !selectedGroup && groups.length > 0,
				'md:col-span-2': groups.length === 0
			}}
		>
			{#if selectedGroup}
				<Button variant="secondary" href="#navigation-panr" class="flex h-auto w-fit p-3 md:hidden">
					<ArrowLeft class="size-5" />
					Retour
				</Button>
			{/if}
			{#each groups as { id, icon, label, items } (id)}
				<div class={{ 'hidden md:block': selectedGroup?.id !== id }}>
					<GroupLignes {id} {icon} {label} {items} {viewmode} />
				</div>
			{:else}
				<p class="text-center text-muted-foreground">Aucune ligne ne correspond à la recherche.</p>
			{/each}
		</div>
	</div>
</main>
