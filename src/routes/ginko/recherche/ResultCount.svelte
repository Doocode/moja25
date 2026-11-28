<script lang="ts">
	import { cn } from '#lib/utils.js';
	import { type ClassValue } from 'clsx';

	interface Props {
		count: number;
		class?: ClassValue;
	}

	let { count, class: className }: Props = $props();
</script>

<p class={cn('mt-8 mb-2 text-sm text-muted-foreground', className)}>
	{count}
	{count > 1 ? 'stations trouvées' : 'station trouvée'}
</p>
