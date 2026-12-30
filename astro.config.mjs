import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://moenchleon.github.io',
  base: '/Str-ssleCasaAG',
  output: 'static',
  integrations: [react()],
  build: {
    inlineStylesheets: 'always',
  },
});
