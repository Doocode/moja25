import { TypeVehicule } from '#core/dto/ginko/index.ts';
import type { VehiculeDR } from '#core/dto/ginko/index.ts';
import { TypeEnergie } from '#lib/core/dto/ginko/Vehicule.ts';
import { cacheVehicule, getCachedVehicule } from './vehiculeCache';

const typeTram = [TypeVehicule.Tramway22Metres, TypeVehicule.Tramway33Metres];

export function isTypeTramway(typeVehicule: TypeVehicule) {
	return typeTram.includes(typeVehicule) || typeVehicule.toLocaleLowerCase().startsWith('tramway');
}

export function getEnergieLabel(energie: TypeEnergie) {
	switch (energie) {
		case TypeEnergie.Gazole:
			return 'Gazole';
		case TypeEnergie.GazNaturel:
			return 'Gaz naturel';
		case TypeEnergie.HybrideElectriqueEtGaz:
			return 'Hybride électrique et gaz';
		case TypeEnergie.Electrique:
			return 'Électrique';
		default:
			return 'Information indisponible';
	}
}

/**
 * Loads vehicle details in the browser, using the 24-hour local cache unless forced.
 */
export async function getVehicule(
	numero: string,
	options: { force?: boolean; signal?: AbortSignal } = {}
): Promise<VehiculeDR> {
	const num = numero.trim();
	if (!num) throw new Error('Numéro de véhicule absent');

	options.signal?.throwIfAborted();

	if (!options.force) {
		const cached = getCachedVehicule(num);
		if (cached) return cached;
	}

	const response = await fetch(`/api/ginko/detailsVehiculeDR/${encodeURIComponent(num)}`, {
		signal: options.signal
	});
	if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

	const vehicule: VehiculeDR = await response.json();
	options.signal?.throwIfAborted();
	cacheVehicule(num, vehicule);
	return vehicule;
}
