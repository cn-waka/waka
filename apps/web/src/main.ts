import { createStorageEngine, startpageSchema } from '@waka/core';
import { createWebPlatformAdapter } from '@waka/platform-web';
import { createStartpageI18n, STARTPAGE_RUNTIME_KEY } from '@waka/ui';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

async function consumeWebShareTarget(storage: ReturnType<typeof createStorageEngine>) {
  const params = new URLSearchParams(window.location.search);
  const sharedUrl = params.get('share_url') || params.get('share_text');
  if (!sharedUrl) return;

  const urlMatch = sharedUrl.match(/https?:\/\/[^\s]+/i);
  const finalUrl = urlMatch ? urlMatch[0] : sharedUrl;
  const title = params.get('share_title') || finalUrl;

  const id = crypto.randomUUID();
  await storage.set(startpageSchema.stashEntries.byId(id), {
    id,
    stashId: 'default',
    title,
    url: finalUrl,
    createdAt: Date.now(),
  });

  window.history.replaceState({}, '', window.location.pathname);
}

async function bootstrap() {
  const platform = createWebPlatformAdapter();
  const storage = createStorageEngine(platform.kv);
  await storage.init();
  await consumeWebShareTarget(storage);

  const app = createApp(App);
  app.use(createPinia());
  app.use(VueQueryPlugin);
  app.use(createStartpageI18n(storage.get(startpageSchema.language)));
  app.provide(STARTPAGE_RUNTIME_KEY, { platform, storage });
  app.mount('#app');
}

void bootstrap();
