import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { Connect, Plugin, PreviewServer, ViteDevServer } from 'vite';
import { createApiApp } from './server/app.js';

/**
 * In development / preview, the API (Express + SQLite) is mounted into the
 * Vite dev server itself so a single process serves both the frontend and
 * the /api endpoints. `npm start` runs server/index.js which does the same
 * for the production build.
 */
function apiServerPlugin(): Plugin {
  return {
    name: 'api-server',
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/api', createApiApp() as unknown as Connect.NextHandleFunction);
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use('/api', createApiApp() as unknown as Connect.NextHandleFunction);
    },
  };
}

export default defineConfig({
  plugins: [react(), apiServerPlugin()],
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});