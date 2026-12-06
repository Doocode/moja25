<script lang="ts">
	import ResultItem from '../../recherche/ResultItem.svelte';
	import ChildrenDrawer from '../../recherche/ChildrenDrawer.svelte';
	import NearbyStopsMap from './map/NearbyStopsMap.svelte';
	import type { Arret, FormattedArret } from '#core/dto/ginko/index.ts';

	interface Props {
		current: Arret;
		arrets: FormattedArret[];
	}

	let { current, arrets }: Props = $props();

	let drawerOpen = $state(false);
	let selectedArret: FormattedArret | null = $state(null);

	function showChildren(arret: FormattedArret) {
		selectedArret = arret;
		drawerOpen = true;
	}
</script>

<div class="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-start">
	<section class="order-2 lg:order-1">
		<h2 class="mb-3 text-xs font-bold tracking-widest text-muted-foreground uppercase">
			Stations à proximité
		</h2>
		<ul class="grid gap-0.5">
			{#each arrets as arret (arret.id)}
				<ResultItem {arret} onchildren={showChildren} />
			{:else}
				<li class="text-center text-muted-foreground">Aucune station à proximité.</li>
			{/each}
		</ul>
	</section>

	<section class="order-1 lg:sticky lg:top-4 lg:order-2">
		<NearbyStopsMap
			{current}
			nearby={arrets}
			onchildren={showChildren}
			class="h-[45dvh] min-h-72 rounded-xl border lg:h-[calc(100dvh-14rem)]"
		/>
	</section>
</div>

<ChildrenDrawer bind:open={drawerOpen} arret={selectedArret} />
