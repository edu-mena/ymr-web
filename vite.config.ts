import { defineConfig, loadEnv, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // '.' = pasta do projeto (onde o Vite é executado); evita depender de @types/node.
  const env = loadEnv(mode, '.', '');

  // Em desenvolvimento, `/backend` (API) e `/media` (uploads públicos) são
  // encaminhados para o servidor indicado em DEV_PROXY_TARGET. Os cookies da
  // sessão passam a ficar associados a localhost.
  const devProxy: ProxyOptions = {
    target: env.DEV_PROXY_TARGET || 'https://ymrindustrial.com',
    changeOrigin: true,
    secure: true,
    cookieDomainRewrite: 'localhost',
  };

  return {
    plugins: [react()],
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
    server: {
      proxy: {
        '/backend': devProxy,
        '/media': devProxy,
      },
    },
  };
});
