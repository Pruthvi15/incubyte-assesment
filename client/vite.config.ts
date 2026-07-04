import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Keep the client off port 3000 so it doesn't clash with the API.
  server: { port: 3001 },
  preview: { port: 3001 },
});
