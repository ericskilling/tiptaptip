import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://tiptaptip.com',
  output: 'static',
  integrations: [
    tailwind({
      // Don't apply Tailwind's base reset so it doesn't conflict with terminal.css/base.css
      applyBaseStyles: false,
    }),
  ],
});
