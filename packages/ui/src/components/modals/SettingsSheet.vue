<script setup lang="ts">
import {
  Archive,
  Folder as FolderIcon,
  Image,
  LifeBuoy,
  Palette,
  Settings,
  X,
} from 'lucide-vue-next';
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui';
import { type Component, computed, markRaw, ref, watch } from 'vue';
import CustomIconsScreen from '../settings/screens/CustomIconsScreen.vue';
import FoldersScreen from '../settings/screens/FoldersScreen.vue';
import GeneralSettingsScreen from '../settings/screens/GeneralSettingsScreen.vue';
import HelpAboutScreen from '../settings/screens/HelpAboutScreen.vue';
import ImportExportScreen from '../settings/screens/ImportExportScreen.vue';
import ThemesScreen from '../settings/screens/ThemesScreen.vue';

export type SettingSectionId =
  | 'general'
  | 'custom-icons'
  | 'folders'
  | 'theme'
  | 'import-export'
  | 'about-help';

type SectionSpec = {
  id: SettingSectionId;
  label: string;
  icon: Component;
  component: Component;
};

const SECTIONS: readonly SectionSpec[] = [
  { id: 'general', label: '通用', icon: markRaw(Settings), component: markRaw(GeneralSettingsScreen) },
  { id: 'custom-icons', label: '自定义图标', icon: markRaw(Image), component: markRaw(CustomIconsScreen) },
  { id: 'folders', label: '文件夹', icon: markRaw(FolderIcon), component: markRaw(FoldersScreen) },
  { id: 'theme', label: '主题', icon: markRaw(Palette), component: markRaw(ThemesScreen) },
  { id: 'import-export', label: '导入 & 导出', icon: markRaw(Archive), component: markRaw(ImportExportScreen) },
  { id: 'about-help', label: '关于 & 帮助', icon: markRaw(LifeBuoy), component: markRaw(HelpAboutScreen) },
];

const props = defineProps<{
  open: boolean;
  isMobile: boolean;
  initialScreen?: SettingSectionId;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
}>();

const activeId = ref<SettingSectionId>(props.initialScreen ?? 'general');

watch(
  () => [props.open, props.initialScreen] as const,
  ([isOpen, initial]) => {
    if (isOpen && initial) {
      activeId.value = initial;
    }
  },
);

const activeSection = computed(
  () => SECTIONS.find((s) => s.id === activeId.value) ?? (SECTIONS[0] as SectionSpec),
);
</script>

<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs" />
      <DialogContent
        class="fixed z-50 flex flex-col overflow-hidden bg-surface-solid text-text-primary shadow-2xl ring-1 ring-surface-edge focus:outline-none"
        :class="
          isMobile
            ? 'pb-safe inset-x-0 bottom-0 h-[88dvh] rounded-t-3xl'
            : 'top-1/2 left-1/2 h-[min(84dvh,680px)] w-[min(90dvw,880px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl'
        "
      >
        <div v-if="isMobile" class="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-frosted-strong" />

        <!-- 顶部标题栏 -->
        <div class="flex shrink-0 items-center justify-between px-6 pt-5 pb-3">
          <DialogTitle class="text-2xl font-light tracking-wide text-text-primary">设置</DialogTitle>
          <DialogClose
            aria-label="关闭设置"
            class="flex h-8 w-8 items-center justify-center rounded-xl text-icon transition hover:bg-frosted"
          >
            <X class="h-4 w-4" />
          </DialogClose>
        </div>

        <!-- 移动端 H5：顶部横向滚动分类标签 -->
        <div v-if="isMobile" class="flex shrink-0 gap-1.5 overflow-x-auto border-b border-divider px-4 pb-3">
          <button
            v-for="section in SECTIONS"
            :key="section.id"
            type="button"
            class="flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition"
            :class="
              activeId === section.id
                ? 'bg-control text-text-primary ring-1 ring-control-edge'
                : 'text-text-subtle hover:bg-ghost-hover'
            "
            @click="activeId = section.id"
          >
            <component :is="section.icon" class="h-3.5 w-3.5" />
            <span>{{ section.label }}</span>
          </button>
        </div>

        <!-- 主体区域：桌面端双栏（左侧 230px 菜单 + 竖分隔线 + 右侧面板），H5 单栏滚动 -->
        <div class="flex min-h-0 flex-1 overflow-hidden">
          <nav
            v-if="!isMobile"
            aria-label="设置分类"
            class="flex w-58 shrink-0 flex-col gap-1 overflow-y-auto px-4 pb-5"
          >
            <button
              v-for="section in SECTIONS"
              :key="section.id"
              type="button"
              class="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition"
              :class="
                activeId === section.id
                  ? 'bg-control font-medium text-text-primary ring-1 ring-control-edge'
                  : 'text-text-subtle hover:bg-ghost-hover hover:text-text-primary'
              "
              @click="activeId = section.id"
            >
              <component :is="section.icon" class="h-4 w-4 shrink-0 text-icon" />
              <span class="truncate">{{ section.label }}</span>
            </button>
          </nav>

          <div v-if="!isMobile" class="my-1 w-px shrink-0 bg-divider" />

          <div class="min-w-0 flex-1 overflow-y-auto px-6 pt-1 pb-6">
            <component :is="activeSection.component" :key="activeSection.id" />
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
