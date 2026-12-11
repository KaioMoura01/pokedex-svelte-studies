import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit({ alias: { '$lib': 'src/lib' }, adapter: adapter({ fallback: 'index.html' }) })]
});
