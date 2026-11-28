<script lang="ts">
	import { Button } from '#shadcn/button/index.ts';
	import { BadgeLigne } from '#lib/ui/ginko/index.ts';
	import { AArrowDown, AArrowUp } from '@lucide/svelte';
	import type { WaitingTimeGroup } from './waitingTimes';
	import type { TempsAttente } from '#core/dto/ginko/index.ts';
	import WaitingTimeItem from './WaitingTimeItem.svelte';

	interface Props {
		group: WaitingTimeGroup;
		largeFontSize?: boolean;
		selected?: boolean;
		onPassageClick?: (temps: TempsAttente) => void;
	}

	let {
		group,
		largeFontSize = $bindable(false),
		onPassageClick,
		selected = false
	}: Props = $props();

	let listePassages = $derived.by(() => {
		const listePassageTemps = group.temps.map((t) => t.temps);
		const uniqueTemps = new Set(listePassageTemps);
		if (uniqueTemps.size === 1) {
			return [group.temps[0]];
		}
		return group.temps;
	});

	function toggleFontSize() {
		largeFontSize = !largeFontSize;
	}
</script>

<li
	class={{
		'relative grid gap-2 rounded-xl border-b p-3 pb-2 md:static md:grid-cols-[1fr_250px] md:p-1.5 md:pl-2.25': true,
		'border-transparent bg-slate-300 ring-4 ring-primary dark:bg-slate-700': selected,
		'border-slate-400/80 bg-slate-200 dark:border-slate-600 dark:bg-slate-800': !selected
	}}
>
	<header class="flex items-center gap-2 md:relative">
		<BadgeLigne
			ligne={group.ligne}
			class="shrink-0 py-1.5 md:rounded-md md:px-2.5 md:py-1 md:text-xl"
		/>

		<div class="grid min-w-0 flex-1 items-center">
			<span class="truncate font-bold md:text-base md:tracking-tight">{group.destination}</span>
			{#if group.precisionDestination}
				<span class="hidden text-xs text-muted-foreground sm:inline md:-mt-1">
					{group.precisionDestination}
				</span>
			{/if}
		</div>

		<Button
			onclick={toggleFontSize}
			size="icon"
			variant="ghost"
			class="absolute top-2 right-2 my-auto rounded-full text-muted-foreground hover:bg-primary hover:text-primary-foreground md:top-0 md:right-0 md:bottom-0 dark:hover:bg-primary dark:hover:text-primary-foreground"
			title={largeFontSize
				? "Désactiver l'affichage en grande police"
				: "Activer l'affichage en grande police"}
		>
			{#if largeFontSize}
				<AArrowDown class="size-5" />
			{:else}
				<AArrowUp class="size-5" />
			{/if}
		</Button>
	</header>

	<ul
		class={{
			'grid items-start text-center': true,
			'grid-cols-2': listePassages.length == 2,
			'grid-cols-3': listePassages.length == 3,
			'grid-cols-4': listePassages.length == 4,
			'grid-cols-5': listePassages.length == 5
		}}
	>
		{#each listePassages as temps, ii (ii)}
			<WaitingTimeItem
				{temps}
				index={ii}
				large={largeFontSize}
				onclick={() => onPassageClick?.(temps)}
			/>
		{:else}
			<li class="text-sm text-muted-foreground col-span-3">Aucun passage prévu</li>
		{/each}
	</ul>
</li>
