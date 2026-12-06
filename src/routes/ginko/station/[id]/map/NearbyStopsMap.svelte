<script lang="ts">
	import './stop-markers.css';
	import BaseMap, { type Leaflet, type MapReadyEvent } from '#lib/ui/map/BaseMap.svelte';
	import type { Arret } from '#core/dto/ginko/index.ts';
	import type { LayerGroup, Map as LeafletMap } from 'leaflet';
	import { buildStopPopup, createCurrentStopIcon, createStopIcon, toLatLng } from './stop-markers';

	interface Props {
		current: Arret;
		nearby: Arret[];
		class?: string;
	}

	let { current, nearby, class: className = '' }: Props = $props();

	let ready = $state<(MapReadyEvent & { layer: LayerGroup }) | null>(null);

	function onready(event: MapReadyEvent) {
		ready = { ...event, layer: event.leaflet.layerGroup().addTo(event.map) };
	}

	function draw(leaflet: Leaflet, map: LeafletMap, layer: LayerGroup) {
		layer.clearLayers();

		for (const arret of nearby) {
			if (arret.id === current.id) continue;
			leaflet
				.marker(toLatLng(arret), { icon: createStopIcon(leaflet, arret), keyboard: false })
				.bindTooltip(arret.nom, { direction: 'top', offset: [0, -14] })
				.bindPopup(buildStopPopup(arret, false), { closeButton: true })
				.addTo(layer);
		}

		leaflet
			.marker(toLatLng(current), {
				icon: createCurrentStopIcon(leaflet, current),
				keyboard: false,
				zIndexOffset: 1000
			})
			.bindTooltip(current.nom, { direction: 'top', offset: [0, -22] })
			.bindPopup(buildStopPopup(current, true), { closeButton: true })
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
