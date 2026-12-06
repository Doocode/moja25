import type { Arret, FormattedArret } from '#core/dto/ginko/index.ts';
import { KindOfStop, kindOfStop } from '#core/helper/ginko/stops.ts';
import type { DivIcon, LatLngTuple } from 'leaflet';

type Leaflet = typeof import('leaflet');

const ICONS: Record<KindOfStop, string> = {
	[KindOfStop.Bus]:
		'<path d="M4 6 2 7"/><path d="M10 6h4"/><path d="m22 7-2-1"/><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M8 15h.01"/><path d="M16 15h.01"/><path d="M6 19v2"/><path d="M18 21v-2"/>',
	[KindOfStop.Tram]:
		'<rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/>'
};

function svg(content: string): string {
	return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
}

export function toLatLng(arret: Arret): LatLngTuple {
	return [arret.latitude, arret.longitude];
}

export function createStopIcon(leaflet: Leaflet, arret: FormattedArret): DivIcon {
	const kind = kindOfStop(arret);
	const isParent = (arret.children?.length ?? 0) > 0;
	const content = isParent
		? '<path d="M6 14 8 10h13l-2 7a2 2 0 0 1-2 1H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v2"/><path d="M2 16a2 2 0 0 0 2 2"/>'
		: ICONS[kind];
	return leaflet.divIcon({
		html: `<div class="stop-marker stop-marker--${isParent ? 'group' : kind.toLowerCase()}">${svg(content)}</div>`,
		className: 'stop-map-div-icon',
		iconSize: [28, 28],
		iconAnchor: [14, 14]
	});
}

// Larger marker with a pulsing halo, to highlight the stop currently displayed
export function createCurrentStopIcon(leaflet: Leaflet, arret: Arret): DivIcon {
	const kind = kindOfStop(arret);
	return leaflet.divIcon({
		html: `<div class="stop-marker-container">
			<div class="stop-marker__halo"></div>
			<div class="stop-marker stop-marker--${kind.toLowerCase()} stop-marker--current">${svg(ICONS[kind])}</div>
		</div>`,
		className: 'stop-map-div-icon',
		iconSize: [56, 56],
		iconAnchor: [28, 28]
	});
}
