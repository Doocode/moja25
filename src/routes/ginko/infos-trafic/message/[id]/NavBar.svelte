<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { Button } from '#shadcn/button/index.ts';
	import { ArrowLeft } from '@lucide/svelte';
	import { resolve } from '$app/paths';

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

<div class="relative container mx-auto flex max-w-6xl items-center justify-between md:mt-6">
	<Button variant="ghost" href={fallbackHref} onclick={goBack} class="h-auto p-3">
		<ArrowLeft class="size-5" />
		<span class="sr-only sm:not-sr-only"> Retour </span>
	</Button>
</div>
