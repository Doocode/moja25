import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { Ligne } from '#core/dto/ginko/index.ts';
import Page from './+page.svelte';

const lignes: Ligne[] = [
	{
		id: 'tram',
		numLignePublic: 'T1',
		libellePublic: 'Chalezeule',
		modeTransport: 1,
		couleurFond: '000000',
		couleurTexte: 'FFFFFF',
		variantes: [],
		periurbain: false,
		scolaire: false,
		typologie: 10
	},
	{
		id: 'bus',
		numLignePublic: 'L3',
		libellePublic: 'Temis',
		modeTransport: 0,
		couleurFond: '000000',
		couleurTexte: 'FFFFFF',
		variantes: [],
		periurbain: false,
		scolaire: false,
		typologie: 20
	}
];

describe('Navigation des groupes de lignes', () => {
	it('relie chaque groupe affiché à son ancre', async () => {
		render(Page, { data: { lignes } });

		const navigation = page.getByRole('navigation', { name: 'Navigation' });
		await expect
			.element(navigation.getByRole('link', { name: 'Tramway' }))
			.toHaveAttribute('href', '#groupe-lignes-10');
		await expect
			.element(navigation.getByRole('link', { name: 'Lianes' }))
			.toHaveAttribute('href', '#groupe-lignes-20');
		expect(document.getElementById('groupe-lignes-10')?.textContent).toContain('Chalezeule');
		expect(document.getElementById('groupe-lignes-20')?.textContent).toContain('Temis');
	});

	it('met à jour le menu lorsque la recherche filtre les groupes', async () => {
		render(Page, { data: { lignes } });

		await page.getByPlaceholder('Rechercher').fill('Temis');
		await expect.element(page.getByRole('link', { name: 'Lianes' })).toBeInTheDocument();
		await expect.element(page.getByRole('link', { name: 'Tramway' })).not.toBeInTheDocument();

		await page.getByPlaceholder('Rechercher').fill('introuvable');
		await expect
			.element(page.getByRole('navigation', { name: 'Navigation' }))
			.not.toBeInTheDocument();
		await expect
			.element(page.getByText('Aucune ligne ne correspond à la recherche.'))
			.toBeInTheDocument();
	});
});
