import { page } from 'vitest/browser';
import { afterEach, describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { Ligne } from '#core/dto/ginko/index.ts';
import '../../layout.css';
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
	afterEach(async () => {
		history.replaceState(history.state, '', location.pathname + location.search);
		await page.viewport(1280, 720);
	});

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

	it('affiche un seul groupe sur mobile et permet de revenir au menu', async () => {
		await page.viewport(390, 844);
		render(Page, { data: { lignes } });

		const navigation = page.getByRole('navigation', { name: 'Navigation' });
		await expect.element(navigation).toBeVisible();
		const navigationElement = navigation.element();
		await expect.element(page.getByText('Chalezeule')).not.toBeVisible();
		await expect.element(page.getByText('Temis')).not.toBeVisible();

		await navigation.getByRole('link', { name: 'Tramway' }).click();
		await expect.element(navigationElement).not.toBeVisible();
		await expect.element(page.getByText('Chalezeule')).toBeVisible();
		await expect.element(page.getByText('Temis')).not.toBeVisible();

		history.back();
		await expect.element(navigation).toBeVisible();
		await expect.element(page.getByText('Chalezeule')).not.toBeVisible();

		history.forward();
		await expect.element(page.getByText('Chalezeule')).toBeVisible();
		await page.getByRole('link', { name: 'Retour aux groupes de lignes' }).click();
		await expect.element(navigation).toBeVisible();
		await expect.element(page.getByText('Chalezeule')).not.toBeVisible();
	});

	it('ouvre directement le groupe indiqué par une ancre sur mobile', async () => {
		await page.viewport(390, 844);
		history.replaceState(history.state, '', '#groupe-lignes-20');
		render(Page, { data: { lignes } });

		await expect.element(page.getByText('Temis')).toBeVisible();
		await expect.element(page.getByText('Chalezeule')).not.toBeVisible();
		await expect.element(page.getByText('Retour aux groupes de lignes')).toBeVisible();
	});

	it('conserve tous les groupes et le menu visibles sur grand écran', async () => {
		await page.viewport(1280, 720);
		render(Page, { data: { lignes } });

		const navigation = page.getByRole('navigation', { name: 'Navigation' });
		const navigationElement = navigation.element();
		await navigation.getByRole('link', { name: 'Tramway' }).click();
		await expect.element(navigation).toBeVisible();
		await expect.element(page.getByText('Chalezeule')).toBeVisible();
		await expect.element(page.getByText('Temis')).toBeVisible();
		await expect.element(page.getByText('Retour aux groupes de lignes')).not.toBeVisible();

		await page.viewport(390, 844);
		await expect.element(navigationElement).not.toBeVisible();
		await expect.element(page.getByText('Chalezeule')).toBeVisible();
		await expect.element(page.getByText('Temis')).not.toBeVisible();
	});
});
