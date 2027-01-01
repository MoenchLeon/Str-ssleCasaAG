import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

const deploy = !!process.env.DEPLOY;

export default defineConfig({
  site: deploy ? 'https://moenchleon.github.io' : undefined,
  base: deploy ? '/Str-ssleCasaAG/' : '/',
  output: 'static',
  integrations: [react()],
  build: {
    inlineStylesheets: 'always',
  },
});
