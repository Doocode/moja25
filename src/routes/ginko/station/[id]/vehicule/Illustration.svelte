<script lang="ts">
	import { type VehiculeDR, TypeVehicule } from '#core/dto/ginko/index.ts';
	import { isTypeTramway } from '#core/helper/ginko/vehicule.ts';
	import {
		BusArticule,
		BusStandard,
		BusMoyenneCapacite,
		TramCafUrbos,
		TramAlstomCitadis
	} from './svg';

	interface Props {
		vehicule: VehiculeDR;
		extendedIllustration?: boolean;
	}

	let { vehicule, extendedIllustration = false }: Props = $props();

	const isTram = $derived(isTypeTramway(vehicule.typeVehicule));
</script>

{#if isTram}
	<div
		class={{
			'-mx-4 mb-4 flex min-w-0 justify-end overflow-hidden px-4 md:-mx-10 md:px-10': true,
			'xl:pointer-events-none xl:mr-0 xl:ml-0 xl:mask-[linear-gradient(to_right,transparent,black_5rem)] xl:px-0':
				extendedIllustration,
			'border-b-3 border-slate-600 bg-linear-to-b from-transparent to-slate-300 dark:border-slate-500 dark:to-slate-700':
				!extendedIllustration
		}}
	>
		{#if vehicule.typeVehicule === TypeVehicule.Tramway22Metres}
			<TramCafUrbos class="h-25 w-auto max-w-none shrink-0" />
		{:else if vehicule.typeVehicule === TypeVehicule.Tramway33Metres}
			<TramAlstomCitadis class="h-25 w-auto max-w-none shrink-0" />
		{/if}
	</div>
{/if}

{#if vehicule.typeVehicule === TypeVehicule.BusArticule}
	<BusArticule class="m-auto mb-4 h-auto w-full max-w-100" />
{:else if vehicule.typeVehicule === TypeVehicule.BusStandard}
	<BusStandard class="m-auto mb-4 h-auto w-full max-w-100" />
{:else if vehicule.typeVehicule === TypeVehicule.BusMoyenneCapacite}
	<BusMoyenneCapacite class="m-auto mb-4 h-auto w-full max-w-100" />
{/if}
