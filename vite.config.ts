import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { TanStackRouterVite } from '@tanstack/router-plugin/vite';
import path from 'path';

export default defineConfig(({ mode }) => {
  const isCapacitor = mode === 'capacitor';
  const isDesktop = mode === 'desktop';
  // Capacitor Android uses './', GitLab Pages uses '/daily-spark/', GitHub Pages / root custom domain uses '/'
  const defaultBase = isCapacitor ? './' : (process.env.GITLAB_CI ? '/daily-spark/' : '/');
  const base = isDesktop ? '/' : (process.env.VITE_BASE_PATH ?? defaultBase);

  return {
    base,

    server: {
      host: true,
      port: 8080,
    },

    plugins: [
      ...(!isDesktop ? [TanStackRouterVite({ target: 'react', autoCodeSplitting: true })] : []),
      react(),
      tailwindcss(),
    ],

    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },

    build: {
      outDir: isDesktop ? 'dist-native' : 'dist',
      ...(isDesktop ? { rollupOptions: { input: path.resolve(import.meta.dirname, 'desktop.html') } } : {}),
      sourcemap: false,
    },
    ...(isDesktop ? { publicDir: false } : {}),
  };
});
