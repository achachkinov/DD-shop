import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import UnoCSS from '@unocss/astro';

export default defineConfig({
  site: 'https://ВАШ_ЛОГИН_GITHUB.github.io',
  base: '/club-shop', // замените на точное имя вашего репозитория на GitHub
  integrations: [svelte(), UnoCSS({ injectReset: true })],
});
