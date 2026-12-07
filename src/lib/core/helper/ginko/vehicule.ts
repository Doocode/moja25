import { TypeVehicule } from '#core/dto/ginko/index.ts';
import { TypeEnergie } from '#lib/core/dto/ginko/Vehicule.ts';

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
