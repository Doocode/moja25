<script lang="ts">
	import { Button } from '#shadcn/button/index.ts';
	import { AArrowUp, X } from '@lucide/svelte';
	import { groupWaitingTimes } from './waitingTimes';
	import type { TempsAttente, TempsLieu } from '#core/dto/ginko/index.ts';
	import WaitingTimeCard from './WaitingTimeCard.svelte';
	import KeepScreenAwake from '#lib/ui/KeepScreenAwake.svelte';
	import { LocalStorageHelper, LocalStorageKey } from '#core/helper/local_storage/index.ts';
	import VehiculeGetter from '../vehicule/VehiculeGetter.svelte';
	import DetailsVehiculeDrawer from '../DetailsVehiculeDrawer.svelte';
	import DetailsArrival from './DetailsArrival.svelte';
	import RefreshDropdown from '#lib/ui/RefreshDropdown.svelte';
	import { defaultRefreshInterval, refreshIntervals } from '#core/refreshSettings.ts';
	import { onMount } from 'svelte';

	interface Props {
		temps: TempsAttente[];
		idArret: string;
		nom?: string;
	}

	let { temps, idArret, nom }: Props = $props();
	let refreshedTemps = $state.raw<{ source: TempsAttente[]; times: TempsAttente[] } | null>(null);
	let refreshInterval = $state(defaultRefreshInterval);
	let initialized = $state(false);

	onMount(() => {
		const storedInterval = Number(
			LocalStorageHelper.getValue(
				LocalStorageKey.GINKO_REFRESH_INTERVAL,
				String(defaultRefreshInterval)
			)
		);
		if (refreshIntervals.includes(storedInterval)) refreshInterval = storedInterval;
		initialized = true;
	});

	$effect(() => {
		if (!initialized) return;
		LocalStorageHelper.setValue(LocalStorageKey.GINKO_REFRESH_INTERVAL, String(refreshInterval));
	});

	$effect(() => {
		if (!initialized || refreshInterval === 0) return;

		const sourceTemps = temps;
		const params = new URLSearchParams(nom ? { nom } : { idArret });
		const controller = new AbortController();
		let pending = false;
		const timer = setInterval(async () => {
			if (pending) return;
			pending = true;
			try {
				const response = await fetch(`/api/ginko/tempsLieu?${params}`, {
					signal: controller.signal,
					cache: 'no-store'
				});
				if (!response.ok) throw new Error(`HTTP ${response.status}`);
				const result: TempsLieu | null = await response.json();
				if (result !== null && !Array.isArray(result.listeTemps)) {
					throw new Error('Invalid waiting times response');
				}
				if (!controller.signal.aborted) {
					refreshedTemps = { source: sourceTemps, times: result?.listeTemps ?? [] };
				}
			} catch (error) {
				if (!controller.signal.aborted) console.error('Failed to refresh waiting times', error);
			} finally {
				pending = false;
			}
		}, refreshInterval);
		return () => {
			clearInterval(timer);
			controller.abort();
		};
	});

	let passages = $derived(refreshedTemps?.source === temps ? refreshedTemps.times : temps);
	let groups = $derived(groupWaitingTimes(passages));

	let largeFontSize = $derived(groups.length < 4);
	let drawerOpen = $state(false);
	let selection = $state.raw<{
		passage: TempsAttente;
		idArret: string;
		nom: string | undefined;
	} | null>(null);
	let selectionUnavailable = $state(false);
	let tempsAttente = $derived.by(() => {
		const current = selection;
		if (!current || current.idArret !== idArret || current.nom !== nom) return null;
		const selected = current.passage;
		if (passages.includes(selected)) return selected;

		if (!selected.numVehicule?.trim()) return null;

		const matches = passages.filter(
			(passage) =>
				passage.numVehicule === selected.numVehicule &&
				passage.idArret === selected.idArret &&
				passage.idLigne === selected.idLigne &&
				passage.sensAller === selected.sensAller &&
				passage.destination === selected.destination
		);
		if (matches.length > 1) return null;
		if (matches.length === 1) return matches[0];

		return (
			passages.find(
				(passage) =>
					passage.idLigne === selected.idLigne && passage.sensAller === selected.sensAller
			) ?? null
		);
	});
	let numVehicule = $derived(tempsAttente?.numVehicule ?? '');
	let pageWidth = $state(1300);

	$effect(() => {
		if (!drawerOpen || !selection) return;
		if (!tempsAttente) {
			drawerOpen = false;
			selection = null;
			selectionUnavailable = true;
		} else if (tempsAttente !== selection.passage) {
			selection = { ...selection, passage: tempsAttente };
		}
	});

	function toggleFontSize() {
		largeFontSize = !largeFontSize;
	}

	function onPassageClick(temps: TempsAttente) {
		drawerOpen = true;
		selection = { passage: temps, idArret, nom };
		selectionUnavailable = false;
	}

	function closeDetails() {
		drawerOpen = false;
		selection = null;
	}
</script>

<svelte:window bind:innerWidth={pageWidth} />

<main
	class={{
		'mx-auto grid w-full max-w-2xl gap-8': true,
		'xl:container xl:w-auto xl:grid-cols-[600px_1fr]': drawerOpen
	}}
>
	<section class="relative z-1 shrink-0">
		<h2 class="mb-1 text-xs font-bold tracking-widest text-muted-foreground uppercase">
			Prochains passages
		</h2>

		<nav class="mb-4">
			<KeepScreenAwake localStorageKey={LocalStorageKey.GINKO_KEEP_SCREEN_AWAKE} />

			{#if groups.length > 0}
				<Button
					onclick={toggleFontSize}
					size="icon"
					variant={largeFontSize ? 'outline' : 'ghost'}
					title={largeFontSize
						? "Désactiver l'affichage en grande police"
						: "Activer l'affichage en grande police"}
				>
					<AArrowUp class="size-5" />
				</Button>
			{/if}

			<RefreshDropdown bind:interval={refreshInterval} />
		</nav>

		{#if selectionUnavailable}
			<p role="status" class="mb-4 text-sm text-muted-foreground">
				Le passage sélectionné n'est plus disponible ou ne peut plus être identifié.
			</p>
		{/if}

		<ul class="grid gap-1">
			{#each groups as group (group.key)}
				<WaitingTimeCard
					{group}
					{largeFontSize}
					{onPassageClick}
					selected={drawerOpen && tempsAttente !== null && group.temps.includes(tempsAttente)}
				/>
			{:else}
				<img
					src="/assets/ginko/vehicule/empty-tram.svg"
					alt="Aucun véhicule disponible"
					class="mx-auto w-50 bg-slate-700 invert-100 hue-rotate-180 dark:hue-rotate-0 dark:invert-0 rounded-[25%] mb-2"
				/>
				<li class="text-center text-muted-foreground">Aucun passage prévu prochainement.</li>
			{/each}
		</ul>
	</section>

	<section class="min-w-0">
		{#if pageWidth < 1280 && tempsAttente}
			<DetailsVehiculeDrawer bind:open={drawerOpen} {numVehicule} {tempsAttente} />
		{:else if drawerOpen && tempsAttente}
			{#key numVehicule}
				<div class="hidden gap-8 xl:block 2xl:grid 2xl:grid-cols-[350px_1fr]">
					<article class="relative z-1">
						<header class="mb-4 flex items-start justify-between">
							<h2 class="mb-1 text-xs font-bold tracking-widest text-muted-foreground uppercase">
								Détails du passage
							</h2>
							<Button onclick={closeDetails} variant="outline" class="2xl:hidden">
								<X class="size-5" />
								Masquer les détails
							</Button>
						</header>
						<DetailsArrival {tempsAttente} />
					</article>

					<article>
						<header class="mb-2 flex items-start justify-between">
							<h2 class="text-xs font-bold tracking-widest text-muted-foreground uppercase">
								Détails du véhicule
							</h2>
							<Button onclick={closeDetails} variant="outline" class="hidden 2xl:flex">
								<X class="size-5" />
								Masquer les détails
							</Button>
						</header>
						<VehiculeGetter {numVehicule} extendedIllustration />
					</article>
				</div>
			{/key}
		{/if}
	</section>
</main>
