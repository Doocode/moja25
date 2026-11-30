import { getTempsLieu } from '#core/api/GinkoApi.ts';
import { isAuthorized } from '#core/helper/api.ts';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ request, url }) => {
	if (!isAuthorized(request, url.origin)) {
		error(403, 'Forbidden');
	}

	const nom = url.searchParams.get('nom')?.trim();
	const idArret = url.searchParams.get('idArret');

	let tempsLieu;
	if (nom) {
		tempsLieu = await getTempsLieu({ nom, nb: 3 });
	} else {
		if (!idArret || !/^[\w-]+$/.test(idArret)) {
			error(400, "L'id de la station n'est pas valide");
		}
		tempsLieu = await getTempsLieu({ idArret, nb: 3 });
	}
	return Response.json(tempsLieu ?? null, { headers: { 'Cache-Control': 'no-store' } });
};
