import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  cacheDir: '.vite',
  server: { port: 5199, strictPort: true },
  build: { target: 'es2020' },
});
