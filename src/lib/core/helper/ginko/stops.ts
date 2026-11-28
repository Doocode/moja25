import type { Arret, FormattedArret } from '#core/dto/ginko/index.ts';

export enum KindOfStop {
	Bus = 'Bus',
	Tram = 'Tram'
}

export function kindOfStop(arret: Arret) {
	if (arret.id.toLowerCase().startsWith('t_')) {
		return KindOfStop.Tram;
	} else {
		return KindOfStop.Bus;
	}
}

export function filterArretsByName(arrets: FormattedArret[], query: string) {
	const terms = normalize(query) // Remove diacritics and normalize special characters
		.split(/\s+/) // Split on spaces to get individual search terms instead of one long string
		.filter(Boolean); // Remove empty strings

	if (terms.length === 0) return []; // No search terms, return empty array

	// Filter and sort
	return arrets
		.filter((a) => {
			const haystack = normalize(a.nom);
			return terms.every((t) => haystack.includes(t)); // Match all search terms
		})
		.sort(
			(a, b) =>
				a.nom.localeCompare(b.nom, 'fr', { numeric: true }) ||
				// If station name is the same: put trams first
				Number(kindOfStop(b) === KindOfStop.Tram) - Number(kindOfStop(a) === KindOfStop.Tram)
		);
}

// Transform [à, é, è, etc.] to [a, e, e, etc.]
export function normalize(search: string) {
	return search
		.normalize('NFD') // Separate diacritics from letters
		.replace(/\p{Diacritic}/gu, '') // Remove diacritics
		.replace(/œ/g, 'oe')
		.replace(/æ/g, 'ae')
		.toLowerCase();
}
