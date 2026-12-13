// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
	integrations: [react()],
	// The shelf page became the case study index at the foot of the homepage.
	redirects: {
		'/work': '/#case-studies',
	},
	vite: {
		plugins: [tailwindcss()],
	},
});
