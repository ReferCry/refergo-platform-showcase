import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://refergo.refer-pc.dev',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
