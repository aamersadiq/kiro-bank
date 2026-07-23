import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The bank-harness API runs on http://localhost:3000 and exposes routes under /api.
// In dev we proxy /api -> the backend so the browser makes same-origin requests
// (no CORS concerns) and the API base URL stays a simple relative "/api".
// Override the backend target with VITE_PROXY_TARGET if it runs elsewhere.
const API_TARGET = process.env.VITE_PROXY_TARGET ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
      },
    },
  },
});
