import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    // Le build atterrit directement dans le dossier que le backend sert.
    // Ainsi, un seul serveur (le backend) sert à la fois l'API et le site.
    outDir: '../backend/public',
    emptyOutDir: true,
  },
});
