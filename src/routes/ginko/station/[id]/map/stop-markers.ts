import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { Arret } from '#core/dto/ginko/index.ts';
import { KindOfStop, kindOfStop } from '#core/helper/ginko/stops.ts';
import type { DivIcon, LatLngTuple } from 'leaflet';

type Leaflet = typeof import('leaflet');

const ICONS: Record<KindOfStop, string> = {
	[KindOfStop.Bus]:
		'<path d="M4 6 2 7"/><path d="M10 6h4"/><path d="m22 7-2-1"/><rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M8 15h.01"/><path d="M16 15h.01"/><path d="M6 19v2"/><path d="M18 21v-2"/>',
	[KindOfStop.Tram]:
		'<rect width="16" height="16" x="4" y="3" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3"/><path d="m18 22-2-3"/><path d="M8 15h.01"/><path d="M16 15h.01"/>'
};

function svg(kind: KindOfStop): string {
	return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[kind]}</svg>`;
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

export function toLatLng(arret: Arret): LatLngTuple {
	return [arret.latitude, arret.longitude];
}

export function createStopIcon(leaflet: Leaflet, arret: Arret): DivIcon {
	const kind = kindOfStop(arret);
	return leaflet.divIcon({
		html: `<div class="stop-marker stop-marker--${kind.toLowerCase()}">${svg(kind)}</div>`,
		className: 'stop-map-div-icon',
		iconSize: [28, 28],
		iconAnchor: [14, 14],
		popupAnchor: [0, -14]
	});
}

// Larger marker with a pulsing halo, to highlight the stop currently displayed
export function createCurrentStopIcon(leaflet: Leaflet, arret: Arret): DivIcon {
	const kind = kindOfStop(arret);
	return leaflet.divIcon({
		html: `<div class="stop-marker-container">
			<div class="stop-marker__halo"></div>
			<div class="stop-marker stop-marker--${kind.toLowerCase()} stop-marker--current">${svg(kind)}</div>
		</div>`,
		className: 'stop-map-div-icon',
		iconSize: [56, 56],
		iconAnchor: [28, 28],
		popupAnchor: [0, -22]
	});
}

export function buildStopPopup(arret: Arret, isCurrent: boolean): HTMLElement {
	const href = resolve('/ginko/station/[id]', { id: arret.id });
	const container = document.createElement('div');
	container.className = 'stop-popup';
	container.innerHTML = `
		<h3 class="stop-popup__title">${escapeHtml(arret.nom)}</h3>
		${
			isCurrent
				? '<span class="stop-popup__subtitle">Arrêt actuel</span>'
				: `<a class="stop-popup__link" href="${escapeHtml(href)}">Voir les horaires</a>`
		}`;

	// Client-side navigation instead of a full page load
	container.querySelector('a')?.addEventListener('click', (event) => {
		event.preventDefault();
		void goto(href);
	});

	return container;
}
