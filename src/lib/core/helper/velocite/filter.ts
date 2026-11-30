import type { FormattedStation } from '#core/dto/jcdecaux/index.ts';
import { normalize } from '#core/helper/strings.ts';

// Filter stations whose name or address contains the query (case and accent insensitive)
export function filterStations(stations: FormattedStation[], query: string): FormattedStation[] {
	const terms = normalize(query) // Remove diacritics and normalize special characters
		.split(/\s+/) // Split on spaces to get individual search terms instead of one long string
		.filter(Boolean); // Remove empty strings

	if (terms.length === 0) return stations; // No search terms, return all stations

	return stations.filter((station) => {
		const normalizedName = normalize(station.name);
		const normalizedAddress = normalize(station.address);

		// Return the station if all search terms are found in either the name or the address
		return terms.every((term) => normalizedName.includes(term) || normalizedAddress.includes(term));
	});
}
