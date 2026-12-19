// @ts-check
import { defineConfig } from 'astro/config';

const site = process.env.SITE_URL ?? 'http://localhost:4400';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  build: { format: 'directory' },
});
