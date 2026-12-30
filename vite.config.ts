import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function serveTariffsData() {
  const tariffsPath = path.resolve(__dirname, 'data/tariffs.json');
  const weatherDataDir = path.resolve(__dirname, 'frontend/public/data/Weather Data');
  return {
    name: 'serve-tariffs-data',
    configureServer(server: { middlewares: { use: Function } }) {
      server.middlewares.use((req: { url?: string }, res: { setHeader: Function; end: Function; statusCode: number }, next: Function) => {
        const pathname = decodeURIComponent((req.url || '').split('?')[0]);
        if (pathname === '/data/tariffs.json') {
          if (!fs.existsSync(tariffsPath)) {
            res.statusCode = 404;
            res.end('Not found');
            return;
          }
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(fs.readFileSync(tariffsPath, 'utf8'));
          return;
        }
        if (pathname.startsWith('/data/Weather Data/')) {
          const rel = pathname.slice('/data/Weather Data/'.length);
          const filePath = path.resolve(weatherDataDir, rel);
          if (!filePath.startsWith(weatherDataDir + path.sep) || !fs.existsSync(filePath)) {
            next();
            return;
          }
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(fs.readFileSync(filePath));
          return;
        }
        next();
      });
    },
    generateBundle(this: { emitFile: Function }) {
      if (fs.existsSync(tariffsPath)) {
        this.emitFile({
          type: 'asset',
          fileName: 'data/tariffs.json',
          source: fs.readFileSync(tariffsPath, 'utf8'),
        });
      }
    },
  };
}

export default defineConfig(() => {
  return {
    root: path.resolve(__dirname, 'frontend'),
    publicDir: path.resolve(__dirname, 'public'),
    plugins: [react(), tailwindcss(), serveTariffsData()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'frontend'),
      },
    },
    build: {
      outDir: path.resolve(__dirname, 'dist'),
      emptyOutDir: true,
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'frontend/index.html'),
          solar_advanced: path.resolve(__dirname, 'frontend/solar_advanced.html'),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
