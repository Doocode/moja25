<script lang="ts" module>
	import type { Map as LeafletMap } from 'leaflet';

	export type Leaflet = typeof import('leaflet');
	export interface MapReadyEvent {
		leaflet: Leaflet;
		map: LeafletMap;
	}
</script>

<script lang="ts">
	import 'leaflet/dist/leaflet.css';
	import { onMount } from 'svelte';
	import type { LatLngExpression, MapOptions } from 'leaflet';
	import { cn } from '#lib/utils.ts';

	interface Props {
		center?: LatLngExpression;
		zoom?: number;
		options?: MapOptions;
		class?: string;
		/** Called once Leaflet is loaded and the map is created (client-side only). */
		onready?: (event: MapReadyEvent) => void;
		/** Called right before the map is removed. */
		onbeforedestroy?: () => void;
	}

	const BESANCON_CENTER: [number, number] = [47.2378, 6.024];

	let {
		center = BESANCON_CENTER,
		zoom = 14.5,
		options = {},
		class: className = '',
		onready,
		onbeforedestroy
	}: Props = $props();

	let element: HTMLDivElement;

	onMount(() => {
		let destroyed = false;
		let map: LeafletMap | null = null;
		let observer: ResizeObserver | null = null;

		void (async () => {
			const leaflet = await import('leaflet');
			if (destroyed) return;

			map = leaflet.map(element, { center, zoom, minZoom: 12, maxZoom: 19, ...options });
			leaflet
				.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
					attribution: '&copy; OpenStreetMap contributors'
				})
				.addTo(map);

			// Keep the map consistent when its container is resized (responsive layout)
			observer = new ResizeObserver(() => map?.invalidateSize());
			observer.observe(element);

			onready?.({ leaflet, map });
		})();

		return () => {
			destroyed = true;
			observer?.disconnect();
			onbeforedestroy?.();
			map?.remove();
			map = null;
		};
	});
</script>

<div bind:this={element} class={cn('z-0 w-full overflow-hidden', className)}></div>

<style>
	:global {
		.leaflet-fade-anim .leaflet-popup {
			--transition-duration: 0.05s;
			-webkit-transition: opacity var(--transition-duration) linear;
			-moz-transition: opacity var(--transition-duration) linear;
			transition: opacity var(--transition-duration) linear;
		}

		:root.dark {
			.leaflet-container {
				background: #000;
			}
			.leaflet-layer {
				filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%);
			}
			.leaflet-control-attribution,
			.leaflet-control-attribution svg {
				filter: invert(1) hue-rotate(180deg) brightness(1.25);
			}
		}

		.leaflet-popup-content-wrapper,
		.leaflet-popup-tip,
		.leaflet-tooltip:has(.velocite-popup) {
			background: var(--background);
			color: var(--text-foreground);
		}
		.leaflet-tooltip:has(.velocite-popup) .leaflet-tooltip-top::before {
			border-top-color: var(--background);
		}

		.leaflet-tooltip {
			border: none;
		}

		.leaflet-tooltip:has(.velocite-popup) {
			border-radius: 1rem;
			padding: 1rem 1.5rem;
		}

		.leaflet-tooltip:not(:has(.velocite-popup)) {
			border-radius: 0.5rem;
			padding-inline: 0.65rem;
		}

		.leaflet-pane {
			font-family:
				'Inter',
				system-ui,
				-apple-system,
				BlinkMacSystemFont,
				'Segoe UI',
				Roboto,
				Oxygen,
				Ubuntu,
				sans-serif;
		}

		.leaflet-popup-content-wrapper {
			border-radius: 1rem;
		}
		.leaflet-container a.leaflet-popup-close-button {
			color: var(--text-foreground);
			width: 60px;
			height: 55px;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 24px;
			border-top-right-radius: 1rem;
			border-bottom-left-radius: 1rem;
			transition: all 0.15s;

			&:hover {
				color: var(--destructive);
				font-size: 40px;
			}
		}
	}
</style>
