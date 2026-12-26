import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  // 禁用隐式全局 auto-import，防止 WXT 将 Monorepo 公共包中的 `storage` 变量误重写为 `wxt/utils/storage`
  imports: false,
  hooks: {
    'config:resolved'(wxt) {
      if (wxt.config.imports) {
        wxt.config.imports.presets = [];
        wxt.config.imports.imports = [];
      }
    },
  },
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: ({ browser }) => {
    const isFirefox = browser === 'firefox';
    const basePermissions = ['storage', 'alarms', 'contextMenus', 'activeTab'];
    const optionalPermissions = ['tabs', 'bookmarks', 'topSites', 'sessions'];

    return {
      name: 'Waka Startpage',
      description: '本地优先的可定制新标签页工作台（支持浏览器扩展 / Web / H5）',
      version: '0.1.0',
      permissions: isFirefox ? [...basePermissions, 'menus'] : basePermissions,
      ...(isFirefox
        ? {
            optional_permissions: [...optionalPermissions, '*://*/*'],
          }
        : {
            optional_permissions: [...optionalPermissions, 'tabGroups', 'declarativeNetRequestWithHostAccess'],
            optional_host_permissions: ['*://*/*'],
          }),
    };
  },
});
