<script setup lang="ts">
import { computed } from 'vue';
import { useStartpageRuntime } from '../../../composables/usePlatform';

const { platform } = useStartpageRuntime();

const runtimeBadge = computed(() => {
  if (platform.kind === 'extension') return `浏览器扩展（${platform.browser}）`;
  if (platform.kind === 'h5') return '移动端 H5 / PWA';
  return '桌面网页版 / PWA';
});

const shortcuts = [
  { keys: 'Alt + E', desc: '进入 / 退出编辑布局模式' },
  { keys: 'Alt + A', desc: '打开添加小部件向导' },
  { keys: 'Alt + S', desc: '打开 / 关闭设置面板' },
  { keys: 'Alt + 1 ~ 9', desc: '快速切换到第 N 个文件夹空间' },
  { keys: 'Esc', desc: '关闭弹窗或退出编辑模式' },
];
</script>

<template>
  <div class="flex flex-col gap-6">
    <h2 class="text-2xl font-light tracking-wide text-text-primary">关于 & 帮助</h2>

    <div class="flex flex-col gap-2 rounded-2xl bg-surface-elevated p-4 ring-1 ring-surface-edge">
      <div class="flex items-center justify-between">
        <span class="text-base font-medium text-text-primary">Waka Startpage</span>
        <span class="rounded-full bg-accent/20 px-2.5 py-0.5 text-xs font-medium text-accent">v0.1.0</span>
      </div>
      <p class="text-xs leading-relaxed text-text-subtle">
        基于 Vue 3.5 + TypeScript + OKLCH 动态色彩引擎构建的本地优先可定制起始页，支持浏览器扩展、桌面 Web 与移动端 H5，数据完全保存在本地并支持 JSON 导入导出。
      </p>
      <div class="pt-1 text-xs text-text-placeholder">当前运行环境：{{ runtimeBadge }}</div>
    </div>

    <section class="flex flex-col gap-2.5">
      <h3 class="text-sm font-medium text-text-primary">键盘快捷键</h3>
      <div class="divide-y divide-divider rounded-2xl bg-surface-elevated px-4 ring-1 ring-surface-edge">
        <div v-for="item in shortcuts" :key="item.keys" class="flex items-center justify-between gap-4 py-2.5 text-xs">
          <kbd class="rounded-lg bg-control px-2.5 py-1 font-mono text-[11px] text-text-primary ring-1 ring-control-edge">
            {{ item.keys }}
          </kbd>
          <span class="text-text-subtle">{{ item.desc }}</span>
        </div>
      </div>
    </section>
  </div>
</template>
