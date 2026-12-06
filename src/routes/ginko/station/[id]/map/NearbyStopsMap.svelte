<script lang="ts">
	import './stop-markers.css';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import BaseMap, { type Leaflet, type MapReadyEvent } from '#lib/ui/map/BaseMap.svelte';
	import type { Arret, FormattedArret } from '#core/dto/ginko/index.ts';
	import type { LayerGroup, Map as LeafletMap } from 'leaflet';
	import { createCurrentStopIcon, createStopIcon, toLatLng } from './stop-markers';

	interface Props {
		current: Arret;
		nearby: FormattedArret[];
		onchildren: (arret: FormattedArret) => void;
		class?: string;
	}

	let { current, nearby, onchildren, class: className = '' }: Props = $props();

	let ready = $state<(MapReadyEvent & { layer: LayerGroup }) | null>(null);

	function onready(event: MapReadyEvent) {
		ready = { ...event, layer: event.leaflet.layerGroup().addTo(event.map) };
	}

	function draw(leaflet: Leaflet, map: LeafletMap, layer: LayerGroup) {
		layer.clearLayers();

		for (const arret of nearby) {
			if (arret.id === current.id) continue;
			const isParent = (arret.children?.length ?? 0) > 0;
			const tooltip = document.createElement('span');
			tooltip.textContent = arret.nom;
			leaflet
				.marker(toLatLng(arret), {
					icon: createStopIcon(leaflet, arret),
					title: isParent ? `Afficher les quais de ${arret.nom}` : arret.nom
				})
				.bindTooltip(tooltip, { direction: 'top', offset: [0, -14] })
				.on('click', () => {
					if (isParent) {
						onchildren(arret);
					} else {
						void goto(resolve('/ginko/station/[id]', { id: arret.id }));
					}
				})
				.addTo(layer);
		}

		const currentTooltip = document.createElement('span');
		currentTooltip.textContent = current.nom;
		leaflet
			.marker(toLatLng(current), {
				icon: createCurrentStopIcon(leaflet, current),
				title: `Arrêt actuel : ${current.nom}`,
				keyboard: false,
				zIndexOffset: 1000
			})
			.bindTooltip(currentTooltip, { direction: 'top', offset: [0, -22] })
			.addTo(layer);

		fit(map);
	}

	// Keep the current stop centered while showing every nearby stop
	function fit(map: LeafletMap) {
		const [lat, lng] = toLatLng(current);
		let dLat = 0;
		let dLng = 0;
		for (const arret of nearby) {
			dLat = Math.max(dLat, Math.abs(arret.latitude - lat));
			dLng = Math.max(dLng, Math.abs(arret.longitude - lng));
		}
		if (dLat === 0 && dLng === 0) {
			map.setView([lat, lng], 17, { animate: false });
			return;
		}
		map.fitBounds(
			[
				[lat - dLat, lng - dLng],
				[lat + dLat, lng + dLng]
			],
			{ padding: [30, 30], maxZoom: 17, animate: false }
		);
	}

	$effect(() => {
		if (ready) draw(ready.leaflet, ready.map, ready.layer);
	});
</script>

<BaseMap
	class={className}
	center={toLatLng(current)}
	zoom={15}
	options={{ minZoom: 11 }}
	{onready}
	onbeforedestroy={() => (ready = null)}
/>
