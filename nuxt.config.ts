export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },
  ssr: false,

  modules: ['@pinia/nuxt', '@pinia/colada-nuxt', '@vueuse/nuxt', '@vite-pwa/nuxt'],

  // Server-only values: never exposed to the browser. Overridden at runtime by NUXT_* env vars.
  runtimeConfig: {
    garminApiKey: '',
    garminApiBase: 'https://personal.connectapi.garmin.com',
  },

  nitro: {
    preset: 'node-server',
  },

  app: {
    head: {
      title: 'Running Stats',
      meta: [{ name: 'theme-color', content: '#0f172a' }],
    },
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Running Stats',
      short_name: 'RunStats',
      description: 'Analyse de mes données Garmin',
      theme_color: '#0f172a',
      background_color: '#0f172a',
      display: 'standalone',
      lang: 'fr',
      icons: [
        { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
        { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    generateSW: {
      navigateFallback: '/',
      // Personal data must never be cached by the service worker.
      navigateFallbackDenylist: [/^\/api\//],
      globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
    },
    devOptions: { enabled: false },
  },

  typescript: { strict: true },
})
