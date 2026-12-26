import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Waka Startpage',
        short_name: 'Waka',
        description: '本地优先的跨端个人起始页与工作台（桌面 Web / 移动端 H5 / PWA）',
        theme_color: '#1b4332',
        background_color: '#0f241c',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
        // 移动端 PWA 接管系统“分享”，直接写入本地 Tab Stash
        share_target: {
          action: '/',
          method: 'GET',
          params: {
            title: 'share_title',
            text: 'share_text',
            url: 'share_url',
          },
        },
      },
    }),
  ],
  server: {
    port: 5178,
  },
});
