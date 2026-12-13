// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://riceandcannoli.com',
  integrations: [sitemap()],
  // Lets Astro resize the feed's cover art at build time, the original is 3000px wide.
  image: {
    domains: ['d3t3ozftmdmh3i.cloudfront.net'],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
