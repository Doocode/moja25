<script lang="ts">
	import './popup.css';
	import './markers.css';
	import { onMount } from 'svelte';
	import 'leaflet/dist/leaflet.css';
	import SortBar from './SortBar.svelte';
	import { browser } from '$app/env';
	import SortDrawer from './SortDrawer.svelte';
	import type { FormattedStation } from '#core/dto/jcdecaux/index.ts';
	import { VelociteSortField } from '#core/enum/VelociteSortField.ts';
	import type { LayerGroup, Map as LeafletMap, Marker } from 'leaflet';
	import { LocateButton } from '../shared/ui/tool-bar';
	import RefreshDropdown from '#lib/ui/RefreshDropdown.svelte';
	import { defaultRefreshInterval, refreshIntervals } from '#core/refreshSettings.ts';
	import { LocalStorageHelper, LocalStorageKey } from '#core/helper/local_storage/index.ts';

	import { blinkStationMarkers, createUserLocationIcon, renderStationMarkers } from './markers';

	interface Props {
		data: { stations: FormattedStation[] };
	}

	let { data }: Props = $props();
	let fetchedStations = $state<FormattedStation[] | null>(null);
	let stations = $derived<FormattedStation[]>(fetchedStations ?? data.stations);
	let selectedSort = $state<VelociteSortField>(VelociteSortField.TOTAL_BIKES);
	let drawerOpen = $state(false);
	let refreshInterval = $state(defaultRefreshInterval);

	let userLocation = $state<{ lat: number; lng: number } | null>(null);
	let userMarker = $state<Marker | null>(null);
	let permissionDenied = $state(false);
	let isLocating = $state(false);
	let hasLocation = $derived(userLocation !== null);

	const BESANCON_CENTER: [number, number] = [47.2378, 6.024];
	const DEFAULT_ZOOM = 14.5;

	let mapElement = $state<HTMLDivElement | null>(null);
	let map = $state<LeafletMap | null>(null);
	let markersLayer = $state<LayerGroup | null>(null);
	let leaflet = $state<typeof import('leaflet') | null>(null);

	// Non reactive : these values change every second and should not trigger a re-render
	let stationMarkers = new Map<number, Marker>();
	let blink = false;

	async function refreshStations() {
		const res = await fetch('/api/jcdecaux/stations');
		if (res.ok) {
			fetchedStations = await res.json();
		}
	}

	function updateMarkers() {
		if (!leaflet || !map || !markersLayer) return;
		stationMarkers = renderStationMarkers(
			leaflet,
			markersLayer,
			stations,
			selectedSort,
			map.getZoom(),
			blink
		);
	}

	function selectSort(field: VelociteSortField) {
		selectedSort = field;
		drawerOpen = false;
	}

	function locateUser() {
		if (!browser || !('geolocation' in navigator)) {
			alert("La géolocalisation n'est pas supportée par votre navigateur.");
			return;
		}

		isLocating = true;

		navigator.geolocation.getCurrentPosition(
			(pos) => {
				isLocating = false;
				permissionDenied = false;

				const lat = pos.coords.latitude;
				const lng = pos.coords.longitude;
				userLocation = { lat, lng };

				if (!leaflet || !map) return;

				if (!userMarker) {
					const icon = createUserLocationIcon(leaflet);
					userMarker = leaflet
						.marker([lat, lng], {
							icon,
							keyboard: false,
							zIndexOffset: 1000
						})
						.addTo(map);
				} else {
					userMarker.setLatLng([lat, lng]);
				}

				map.flyTo([lat, lng], 16, {
					duration: 0.5,
					easeLinearity: 0.25
				});
			},
			(err) => {
				isLocating = false;
				if (err.code === err.PERMISSION_DENIED) {
					permissionDenied = true;
				}
			},
			{
				enableHighAccuracy: true,
				timeout: 10000,
				maximumAge: 10000
			}
		);
	}

	onMount(() => {
		// LOCAL STORAGE
		// - Selected sort field
		const storedSortField = LocalStorageHelper.getValue(LocalStorageKey.VELOCITE_SORT_FIELD, '');
		const validSortField = Object.values(VelociteSortField).find(
			(field) => field === storedSortField
		);
		if (validSortField) selectedSort = validSortField;

		// - Refresh interval
		const storedInterval = Number(
			LocalStorageHelper.getValue(
				LocalStorageKey.VELOCITE_REFRESH_INTERVAL,
				String(defaultRefreshInterval)
			)
		);
		if (refreshIntervals.includes(storedInterval)) refreshInterval = storedInterval;

		// GPS LOCATION
		// - User location permission status
		if (browser && 'permissions' in navigator) {
			void navigator.permissions
				?.query({ name: 'geolocation' })
				.then((permissionStatus) => {
					permissionDenied = permissionStatus.state === 'denied';
					permissionStatus.onchange = () => {
						permissionDenied = permissionStatus.state === 'denied';
					};
				})
				.catch(() => {
					// Inactive ou non supporté
				});
		}

		let destroyed = false;

		// LEAFLET
		// - Initialize the Leaflet map and markers layer
		void (async () => {
			if (!mapElement || destroyed) return;

			leaflet = await import('leaflet');
			if (destroyed || !mapElement) return;

			map = leaflet.map(mapElement, {
				center: BESANCON_CENTER,
				zoom: DEFAULT_ZOOM,
				zoomControl: true,
				minZoom: 12,
				maxZoom: 19
			});

			leaflet
				.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
					attribution: '&copy; OpenStreetMap contributors'
				})
				.addTo(map);

			markersLayer = leaflet.layerGroup().addTo(map);

			map.on('zoomend', () => {
				updateMarkers();
			});

			updateMarkers();
		})();

		return () => {
			destroyed = true;
			userMarker?.remove();
			userMarker = null;
			map?.remove();
			map = null;
			markersLayer = null;
		};
	});

	$effect(() => {
		if (!browser) return;
		LocalStorageHelper.setValue(LocalStorageKey.VELOCITE_REFRESH_INTERVAL, String(refreshInterval));
	});

	$effect(() => {
		if (refreshInterval === 0) return;
		const id = setInterval(refreshStations, refreshInterval);
		return () => clearInterval(id);
	});

	// Alternate the display of markers that need to blink between two markers every second
	$effect(() => {
		if (!browser) return;
		const id = setInterval(() => {
			blink = !blink;
			if (!leaflet || !map) return;
			blinkStationMarkers(leaflet, stations, stationMarkers, selectedSort, map.getZoom(), blink);
		}, 1000);
		return () => clearInterval(id);
	});

	$effect(() => {
		if (!browser) return;
		LocalStorageHelper.setValue(LocalStorageKey.VELOCITE_SORT_FIELD, selectedSort);
	});

	$effect(() => {
		void selectedSort;
		void stations;
		updateMarkers();
	});
</script>

<svelte:head>
	<title>[Vélocité] Carte interactive</title>
</svelte:head>

<main
	class="relative mx-auto flex min-h-[calc(100dvh-113px)] flex-col sm:min-h-[calc(100dvh-137px)]"
>
	<div
		bind:this={mapElement}
		class="z-0 h-[calc(100dvh-72px)] w-full overflow-hidden sm:h-[calc(100dvh-134px)] md:h-[calc(100dvh-137px)]"
	></div>

	<div
		class="fixed top-17 right-2 z-20 flex flex-col gap-1 rounded-xl border bg-background/20 p-2 shadow-xl backdrop-blur sm:top-17 dark:bg-background/80"
	>
		<RefreshDropdown bind:interval={refreshInterval} />

		<LocateButton {permissionDenied} {hasLocation} loading={isLocating} onclick={locateUser} />
	</div>

	<SortBar bind:selectedSort bind:drawerOpen onSelectSort={selectSort} />

	<SortDrawer bind:selectedSort bind:open={drawerOpen} onSelectSort={selectSort} />
</main>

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
				/*filter: invert(1) hue-rotate(180deg) brightness(1.25);*/ /* TODO: add brightness control (advanced controls)*/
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
