<script setup lang="ts">
import { type Language, type SidebarOrientation, startpageSchema } from '@waka/core';
import { useWindowSize } from '@vueuse/core';
import { HelpCircle, Info } from 'lucide-vue-next';
import { computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useStartpageRuntime } from '../../../composables/usePlatform';
import { useStorageCell } from '../../../composables/useStorage';

const { locale } = useI18n();
const { platform } = useStartpageRuntime();
const { width: windowWidth } = useWindowSize();

const { value: language, set: setLanguage } = useStorageCell(startpageSchema.language);
const { value: sidebarOrientation, set: setSidebarOrientation } = useStorageCell(startpageSchema.sidebarOrientation);
const { value: newTabTitle, set: setNewTabTitle } = useStorageCell(startpageSchema.newTabTitle);
const { value: analyticsEnabled, set: setAnalyticsEnabled } = useStorageCell(startpageSchema.analyticsEnabled);
const { value: rememberLastFolder, set: setRememberLastFolder } = useStorageCell(startpageSchema.rememberLastFolder);
const { set: setLastFolder } = useStorageCell(startpageSchema.lastFolder);
const { value: autoHideSidebar, set: setAutoHideSidebar } = useStorageCell(startpageSchema.autoHideSidebar);
const { value: showBookmarksBar, set: setShowBookmarksBar } = useStorageCell(startpageSchema.showBookmarksBar);
const { value: compactMode, set: setCompactMode } = useStorageCell(startpageSchema.compactMode);
const { value: automaticCompactMode, set: setAutomaticCompactMode } = useStorageCell(
  startpageSchema.automaticCompactMode,
);
const { value: compactThreshold, set: setCompactThreshold } = useStorageCell(
  startpageSchema.automaticCompactModeThreshold,
);
const { value: showLoadAnimation, set: setShowLoadAnimation } = useStorageCell(startpageSchema.showLoadAnimation);

const breakpoints = Array.from({ length: 36 }, (_, idx) => (idx + 5) * 100);
const screenWidth = computed(() =>
  typeof window !== 'undefined' && window.screen?.width ? window.screen.width : windowWidth.value,
);
const canShowBookmarksBar = computed(() => platform.hasCapability('extension:bookmarks'));

watch(
  newTabTitle,
  (title) => {
    if (typeof document !== 'undefined' && title) {
      document.title = title;
    }
  },
  { immediate: true },
);

async function onLanguageChange(event: Event) {
  const next = (event.target as HTMLSelectElement).value as Language;
  locale.value = next;
  await setLanguage(next);
}

async function onOrientationChange(event: Event) {
  const next = (event.target as HTMLSelectElement).value as SidebarOrientation;
  await setSidebarOrientation(next);
}

async function onToggleRememberLastFolder(checked: boolean) {
  await setRememberLastFolder(checked);
  if (!checked) {
    await setLastFolder(undefined);
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <h2 class="text-2xl font-light tracking-wide text-text-primary">通用</h2>

    <!-- 语言 -->
    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">语言</span>
      <select
        :value="language"
        class="w-full rounded-xl bg-control px-3 py-2.5 text-sm text-text-primary ring-1 ring-control-edge focus:outline-none focus:ring-accent"
        @change="onLanguageChange"
      >
        <option value="zh-CN">中文 (简体)</option>
        <option value="en">English</option>
      </select>
    </label>

    <!-- 本地存储说明提示框 -->
    <div class="flex items-start gap-3 rounded-2xl bg-control/75 p-3.5 text-xs leading-relaxed text-text-primary ring-1 ring-control-edge">
      <Info class="mt-0.5 h-4 w-4 shrink-0 text-icon" />
      <p>
        所有设置均保存在本地浏览器中，可通过「导入 & 导出」功能随时备份并在多台设备间迁移。
      </p>
    </div>

    <!-- 侧边栏方向 -->
    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">侧边栏方向</span>
      <select
        :value="sidebarOrientation"
        class="w-full rounded-xl bg-control px-3 py-2.5 text-sm text-text-primary ring-1 ring-control-edge focus:outline-none focus:ring-accent"
        @change="onOrientationChange"
      >
        <option value="auto">自动（横屏纵向 / 竖屏横向）</option>
        <option value="vertical">始终纵向</option>
        <option value="horizontal">始终横向</option>
      </select>
    </label>

    <!-- 新标签页标题 -->
    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">新标签页标题</span>
      <input
        :value="newTabTitle"
        type="text"
        placeholder="Waka Start"
        class="w-full rounded-xl bg-control px-3 py-2.5 text-sm text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
        @input="setNewTabTitle(($event.target as HTMLInputElement).value)"
      />
    </label>

    <!-- 开关项列表 -->
    <div class="flex flex-col gap-3 pt-1 text-sm">
      <label class="flex cursor-pointer items-center gap-2.5 text-text-primary">
        <input
          type="checkbox"
          :checked="analyticsEnabled"
          class="h-4 w-4 rounded accent-[var(--ds-accent)]"
          @change="setAnalyticsEnabled(($event.target as HTMLInputElement).checked)"
        />
        <span>发送分析数据</span>
        <span title="默认关闭，仅在勾选后统计匿名使用指标与 LCP/INP 性能" class="text-text-placeholder">
          <HelpCircle class="h-3.5 w-3.5" />
        </span>
      </label>

      <label class="flex cursor-pointer items-center gap-2.5 text-text-primary">
        <input
          type="checkbox"
          :checked="rememberLastFolder"
          class="h-4 w-4 rounded accent-[var(--ds-accent)]"
          @change="onToggleRememberLastFolder(($event.target as HTMLInputElement).checked)"
        />
        <span>记住上次打开的文件夹</span>
      </label>

      <label class="flex cursor-pointer items-center gap-2.5 text-text-primary">
        <input
          type="checkbox"
          :checked="autoHideSidebar"
          class="h-4 w-4 rounded accent-[var(--ds-accent)]"
          @change="setAutoHideSidebar(($event.target as HTMLInputElement).checked)"
        />
        <span>自动隐藏侧边栏</span>
      </label>

      <label
        class="flex items-center gap-2.5"
        :class="canShowBookmarksBar ? 'cursor-pointer text-text-primary' : 'cursor-not-allowed text-text-placeholder'"
      >
        <input
          type="checkbox"
          :checked="showBookmarksBar"
          :disabled="!canShowBookmarksBar"
          class="h-4 w-4 rounded accent-[var(--ds-accent)]"
          @change="setShowBookmarksBar(($event.target as HTMLInputElement).checked)"
        />
        <span>显示书签栏</span>
        <span v-if="!canShowBookmarksBar" class="text-xs text-text-placeholder">（仅浏览器扩展可用）</span>
      </label>

      <label
        class="flex items-center gap-2.5"
        :class="automaticCompactMode ? 'cursor-not-allowed text-text-placeholder' : 'cursor-pointer text-text-primary'"
      >
        <input
          type="checkbox"
          :checked="compactMode"
          :disabled="automaticCompactMode"
          class="h-4 w-4 rounded accent-[var(--ds-accent)]"
          @change="setCompactMode(($event.target as HTMLInputElement).checked)"
        />
        <span>始终使用紧凑模式</span>
      </label>

      <label class="flex cursor-pointer items-center gap-2.5 text-text-primary">
        <input
          type="checkbox"
          :checked="automaticCompactMode"
          class="h-4 w-4 rounded accent-[var(--ds-accent)]"
          @change="setAutomaticCompactMode(($event.target as HTMLInputElement).checked)"
        />
        <span>根据屏幕尺寸自动切换到紧凑模式</span>
      </label>

      <!-- 自动紧凑模式阈值 -->
      <div v-if="automaticCompactMode" class="flex flex-col gap-1.5 pt-1">
        <label class="flex flex-col gap-1.5">
          <span class="text-xs text-text-subtle">切换到紧凑模式，当屏幕尺寸小于某个值</span>
          <select
            :value="compactThreshold"
            class="w-full rounded-xl bg-control px-3 py-2.5 text-sm text-text-primary ring-1 ring-control-edge focus:outline-none focus:ring-accent"
            @change="setCompactThreshold(Number(($event.target as HTMLSelectElement).value))"
          >
            <option v-for="bp in breakpoints" :key="bp" :value="bp">&lt; {{ bp }}px</option>
          </select>
        </label>
        <p class="pl-0.5 text-xs text-text-subtle">你当前的屏幕宽度为 {{ screenWidth }}px</p>
      </div>

      <label class="flex cursor-pointer items-center gap-2.5 text-text-primary">
        <input
          type="checkbox"
          :checked="showLoadAnimation"
          class="h-4 w-4 rounded accent-[var(--ds-accent)]"
          @change="setShowLoadAnimation(($event.target as HTMLInputElement).checked)"
        />
        <span>打开新标签页时显示加载动画</span>
      </label>
    </div>
  </div>
</template>
