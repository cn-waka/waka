import { createStorageEngine, startpageSchema } from '@waka/core';
import { createExtensionPlatformAdapter } from '@waka/platform-extension';
import { createStartpageI18n, STARTPAGE_RUNTIME_KEY } from '@waka/ui';
import { VueQueryPlugin } from '@tanstack/vue-query';
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

async function bootstrap() {
  const platform = createExtensionPlatformAdapter();
  const storage = createStorageEngine(platform.kv);
  await storage.init();

  const app = createApp(App);
  app.use(createPinia());
  app.use(VueQueryPlugin);
  app.use(createStartpageI18n(storage.get(startpageSchema.language)));
  app.provide(STARTPAGE_RUNTIME_KEY, { platform, storage });
  app.mount('#app');
}

void bootstrap();
