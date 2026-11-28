<script lang="ts">
	import { MapPin } from '@lucide/svelte';
	import Section from './Section.svelte';
	import type { FormattedArret } from '#core/dto/ginko/index.ts';
	import ResultList from '../../../recherche/ResultList.svelte';
	import ChildrenDrawer from '../../../recherche/ChildrenDrawer.svelte';

	interface Props {
		arrets: FormattedArret[];
	}

	let { arrets }: Props = $props();

	let selectedArret = $state<FormattedArret | null>(null);
	let drawerOpen = $state(false);

	function showChildren(arret: FormattedArret) {
		selectedArret = arret;
		drawerOpen = true;
	}
</script>

<Section title="Arrêts concernés" icon={MapPin}>
	<ResultList {arrets} onchildren={showChildren} />
</Section>

<ChildrenDrawer bind:open={drawerOpen} arret={selectedArret} />
