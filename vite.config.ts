import { configDefaults, defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// VITE_APP_BASE_PATH is the public path the app is served under, such as /genapp/<slug>/
// behind the CtrlC Dev/UAT gateway (the gateway strips it before nginx). Default "/" for
// local development and direct localhost access.
function basePath(mode: string): string {
  const raw = (process.env.VITE_APP_BASE_PATH ?? loadEnv(mode, process.cwd(), 'VITE_').VITE_APP_BASE_PATH ?? '/').trim() || '/';
  const withLead = raw.startsWith('/') ? raw : `/${raw}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

export default defineConfig(({ mode }) => ({
  base: basePath(mode),
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    css: false,
    exclude: [...configDefaults.exclude, 'tests/e2e/**'],
  },
}));
