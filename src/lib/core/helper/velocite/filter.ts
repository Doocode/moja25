import type { FormattedStation } from '#core/dto/jcdecaux/index.ts';
import { normalize } from '#core/helper/strings.ts';

// Filter stations whose name or address contains the query (case and accent insensitive)
export function filterStations(stations: FormattedStation[], query: string): FormattedStation[] {
	const normalizedQuery = normalize(query.trim());
	if (!normalizedQuery) return stations;

	return stations.filter(
		(station) =>
			normalize(station.name).includes(normalizedQuery) ||
			normalize(station.address).includes(normalizedQuery)
	);
}
