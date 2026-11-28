<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { ArrowLeft, Route } from '@lucide/svelte';
	import { Button } from '#shadcn/button/index.ts';
	import { resolve } from '$app/paths';

	interface Props {
		idLigne: string;
	}

	let { idLigne }: Props = $props();

	const fallbackHref = resolve('ginko/infos-trafic');
	let canGoBack = $state(false);

	// `from` is null when this page is the first one of the session
	afterNavigate(({ from, shallow, type }) => {
		if (shallow && type === 'goto') return;

		canGoBack = from !== null;
	});

	function goBack(event: MouseEvent) {
		event.preventDefault();
		if (canGoBack) {
			history.back();
		} else {
			goto(fallbackHref);
		}
	}
</script>

<div class="relative container mx-auto flex max-w-225 items-center justify-between md:mt-6">
	<Button variant="ghost" href={fallbackHref} onclick={goBack} class="h-auto p-3">
		<ArrowLeft class="size-5" />
		<span class="sr-only sm:not-sr-only">
			Retour
			<span class="sr-only">vers la liste des infos trafic</span>
		</span>
	</Button>

	<Button variant="ghost" href={resolve('/ginko/lignes/[idLigne]', { idLigne })} class="h-auto p-3">
		<span class="sr-only sm:not-sr-only">
			Détails
			<span class="sr-only">de la ligne</span>
		</span>
		<Route class="size-5" />
	</Button>
</div>
