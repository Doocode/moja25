import adapter from '@sveltejs/adapter-vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { sveltekit } from '@sveltejs/kit/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter()
		}),
		VitePWA({
			registerType: 'autoUpdate',
			includeAssets: ['favicon.svg', 'robots.txt', 'apple-touch-icon.png'],
			manifest: {
				name: 'Asap Besançon',
				short_name: 'Asap',
				description: 'Les mobilités dans le Grand Besançon',
				background_color: '#111111',
				theme_color: '#00c8ff',
				lang: 'fr-FR',
				icons: [
					{
						src: '/assets/pwa/icon-128.png',
						sizes: '128x128',
						type: 'image/png'
					},
					{
						src: '/assets/pwa/icon-144.png',
						sizes: '144x144',
						type: 'image/png'
					},
					{
						src: '/assets/pwa/icon-152.png',
						sizes: '152x152',
						type: 'image/png'
					},
					{
						src: '/assets/pwa/icon-192.png',
						sizes: '192x192',
						type: 'image/png'
					},
					{
						src: '/assets/pwa/icon-256.png',
						sizes: '256x256',
						type: 'image/png'
					},
					{
						src: '/assets/pwa/icon-512.png',
						sizes: '512x512',
						type: 'image/png',
						purpose: 'any'
					}
				]
			}
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},

			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
