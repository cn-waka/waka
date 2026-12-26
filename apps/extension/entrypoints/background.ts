import { createStorageEngine, startpageSchema } from '@waka/core';
import { createExtensionPlatformAdapter } from '@waka/platform-extension';
import browser from 'webextension-polyfill';
import { defineBackground } from 'wxt/utils/define-background';

const MENU_STASH_PAGE = 'waka-stash-page';
const MENU_STASH_LINK = 'waka-stash-link';

export default defineBackground(() => {
  const platform = createExtensionPlatformAdapter();
  const storage = createStorageEngine(platform.kv);

  const ready = storage.init();

  async function registerContextMenus() {
    if (!browser.contextMenus) return;
    await browser.contextMenus.removeAll();
    browser.contextMenus.create({
      id: MENU_STASH_PAGE,
      title: '暂存当前标签页到 Tab Stash',
      contexts: ['page'],
    });
    browser.contextMenus.create({
      id: MENU_STASH_LINK,
      title: '暂存链接到 Tab Stash',
      contexts: ['link'],
    });
  }

  browser.runtime.onInstalled.addListener(() => {
    void registerContextMenus();
  });

  if (browser.contextMenus) {
    browser.contextMenus.onClicked.addListener(async (info, tab) => {
      await ready;
      const url = info.menuItemId === MENU_STASH_LINK ? info.linkUrl : tab?.url;
      const title = info.menuItemId === MENU_STASH_LINK ? info.linkText || url : tab?.title || url;
      if (!url || !/^https?:\/\//i.test(url)) return;

      const id = crypto.randomUUID();
      await storage.set(startpageSchema.stashEntries.byId(id), {
        id,
        stashId: 'default',
        title: title || url,
        url,
        createdAt: Date.now(),
      });
    });
  }
});
