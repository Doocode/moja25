<script lang="ts">
	import type { Ligne } from '#core/dto/ginko/index.ts';
	import { cn } from '#lib/utils.ts';

	interface Props {
		ligne: Pick<Ligne, 'numLignePublic' | 'couleurFond' | 'couleurTexte'>;
		class?: string;
		invertColors?: boolean;
	}

	let { ligne, class: className, invertColors = false }: Props = $props();
</script>

<div
	class={cn(
		'inline-flex min-w-10 items-center justify-center rounded-sm px-2 py-1 font-bold tabular-nums',
		className
	)}
	style:background={invertColors ? `#${ligne.couleurTexte}` : `#${ligne.couleurFond}`}
	style:color={invertColors ? `#${ligne.couleurFond}` : `#${ligne.couleurTexte}`}
	style:--border_color={ligne.couleurFond.toLowerCase() == 'ffffff' ||
	ligne.couleurFond.toLowerCase() == 'fff'
		? `#${ligne.couleurTexte}`
		: `#${ligne.couleurFond}`}
>
	{ligne.numLignePublic}
</div>

<style>
	:root:not(.dark) div {
		--border_color: transparent;
		box-shadow: 0 0 0 2px var(--border_color) inset;
	}
</style>
