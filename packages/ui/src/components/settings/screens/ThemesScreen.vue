<script setup lang="ts">
import {
  BUILTIN_THEMES,
  type ColorScheme,
  type CustomTheme,
  resolveColorScheme,
  startpageSchema,
} from '@waka/core';
import { Check, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-vue-next';
import { computed, ref } from 'vue';
import { useStartpageRuntime } from '../../../composables/usePlatform';
import { useStorageCell } from '../../../composables/useStorage';
import { useStartpageTheme } from '../../../composables/useTheme';

const { platform } = useStartpageRuntime();
const { theme, setTheme, colorScheme, setColorScheme } = useStartpageTheme();
const { value: customThemes, set: setCustomThemes } = useStorageCell(startpageSchema.customThemes);

const editingCustom = ref(false);
const editingOriginalName = ref<string | null>(null);
const draftName = ref('');
const draftHue = ref(160);
const draftChroma = ref(0.13);
const draftLightness = ref(0.38);
const draftHideDotPattern = ref(false);
const draftBgFile = ref<File | null>(null);
const draftBgPath = ref<string | undefined>(undefined);

const resolvedMode = computed(() => resolveColorScheme(colorScheme.value));

function openNewThemeEditor() {
  editingOriginalName.value = null;
  draftName.value = `我的主题 ${customThemes.value.length + 1}`;
  draftHue.value = 195;
  draftChroma.value = 0.13;
  draftLightness.value = 0.38;
  draftHideDotPattern.value = false;
  draftBgFile.value = null;
  draftBgPath.value = undefined;
  editingCustom.value = true;
}

function openEditThemeEditor(item: CustomTheme) {
  editingOriginalName.value = item.name;
  draftName.value = item.name;
  draftHue.value = Math.round(item.accent.h);
  draftChroma.value = Number(item.accent.c.toFixed(3));
  draftLightness.value = Number(item.accent.l.toFixed(2));
  draftHideDotPattern.value = Boolean(item.hideDotPattern);
  draftBgFile.value = null;
  draftBgPath.value = item.backgroundFilePath;
  editingCustom.value = true;
}

function onPickBackground(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    draftBgFile.value = file;
  }
  input.value = '';
}

async function saveCustomTheme() {
  const cleanName = draftName.value.trim();
  if (!cleanName) return;

  let bgPath = draftBgPath.value;
  if (draftBgFile.value) {
    bgPath = `theme-bg-${crypto.randomUUID()}`;
    await platform.files.write(bgPath, draftBgFile.value);
  }

  const nextTheme: CustomTheme = {
    name: cleanName,
    type: 'custom',
    accent: { l: draftLightness.value, c: draftChroma.value, h: draftHue.value },
    hideDotPattern: draftHideDotPattern.value,
    backgroundFilePath: bgPath,
  };

  const filtered = customThemes.value.filter(
    (t) => t.name !== editingOriginalName.value && t.name !== cleanName,
  );
  await setCustomThemes([...filtered, nextTheme]);
  await setTheme(cleanName);
  editingCustom.value = false;
}

async function deleteCustomTheme(item: CustomTheme) {
  if (item.backgroundFilePath) {
    await platform.files.remove(item.backgroundFilePath);
  }
  await setCustomThemes(customThemes.value.filter((t) => t.name !== item.name));
  if (theme.value === item.name) {
    await setTheme('Greenery');
  }
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex items-center justify-between gap-4">
      <h2 class="text-2xl font-light tracking-wide text-text-primary">主题</h2>
      <button
        v-if="!editingCustom"
        type="button"
        class="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-medium text-on-accent transition hover:bg-accent-hover"
        @click="openNewThemeEditor"
      >
        <Plus class="h-4 w-4" />
        <span>新建主题</span>
      </button>
    </div>

    <!-- 自定义主题编辑器 -->
    <form
      v-if="editingCustom"
      class="flex flex-col gap-4 rounded-2xl bg-surface-elevated p-4 ring-1 ring-surface-edge"
      @submit.prevent="saveCustomTheme"
    >
      <div class="flex items-center gap-3">
        <div
          class="h-12 w-12 shrink-0 rounded-2xl shadow ring-1 ring-white/20"
          :style="{ background: `oklch(${draftLightness} ${draftChroma} ${draftHue})` }"
        />
        <label class="flex min-w-0 flex-1 flex-col gap-1">
          <span class="text-xs text-text-subtle">主题名称</span>
          <input
            v-model="draftName"
            type="text"
            required
            class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge focus:outline-none focus:ring-accent"
          />
        </label>
      </div>

      <label class="flex flex-col gap-1 text-xs text-text-subtle">
        <span>色相 Hue：{{ draftHue }}°</span>
        <input v-model.number="draftHue" type="range" min="0" max="360" step="1" class="accent-[var(--ds-accent)]" />
      </label>

      <label class="flex flex-col gap-1 text-xs text-text-subtle">
        <span>彩度 Chroma：{{ draftChroma }}</span>
        <input
          v-model.number="draftChroma"
          type="range"
          min="0"
          max="0.22"
          step="0.005"
          class="accent-[var(--ds-accent)]"
        />
      </label>

      <label class="flex flex-col gap-1 text-xs text-text-subtle">
        <span>表面基准明度 Lightness：{{ draftLightness }}</span>
        <input
          v-model.number="draftLightness"
          type="range"
          min="0.24"
          max="0.52"
          step="0.01"
          class="accent-[var(--ds-accent)]"
        />
      </label>

      <div class="flex items-center justify-between gap-2">
        <label
          class="flex cursor-pointer items-center gap-1.5 rounded-xl bg-control px-3.5 py-2 text-xs text-text-primary ring-1 ring-control-edge hover:bg-control-hover"
        >
          <ImageIcon class="h-4 w-4" />
          <span>{{ draftBgFile ? draftBgFile.name : draftBgPath ? '更换自定义壁纸' : '上传自定义背景图（可选）' }}</span>
          <input type="file" accept="image/*" class="hidden" @change="onPickBackground" />
        </label>
      </div>

      <label class="flex cursor-pointer items-center gap-2 text-sm text-text-primary">
        <input v-model="draftHideDotPattern" type="checkbox" class="h-4 w-4 accent-[var(--ds-accent)]" />
        <span>隐藏背景点阵纹理</span>
      </label>

      <div class="flex justify-end gap-2 pt-1">
        <button
          type="button"
          class="rounded-full bg-frosted px-4 py-2 text-xs text-text-subtle hover:text-text-primary"
          @click="editingCustom = false"
        >
          取消
        </button>
        <button
          type="submit"
          class="rounded-full bg-accent px-6 py-2 text-xs font-medium text-on-accent hover:bg-accent-hover"
        >
          保存并应用
        </button>
      </div>
    </form>

    <!-- 主题卡片网格 + 色彩模式 -->
    <template v-else>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <!-- 8 套内置 OKLCH 主题 -->
        <button
          v-for="item in BUILTIN_THEMES"
          :key="item.name"
          type="button"
          class="group relative flex h-24 flex-col justify-end overflow-hidden rounded-2xl p-3 text-left transition"
          :class="theme === item.name ? 'ring-2 ring-accent' : 'ring-1 ring-surface-edge hover:ring-accent-border'"
          :style="{ background: item.gradient[resolvedMode] }"
          @click="setTheme(item.name)"
        >
          <span
            v-if="theme === item.name"
            class="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-on-accent"
          >
            <Check class="h-3.5 w-3.5" />
          </span>
          <span
            class="inline-flex w-fit items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm"
          >
            <span
              class="h-2.5 w-2.5 rounded-full"
              :style="{ background: `oklch(0.66 ${item.accent.c} ${item.accent.h})` }"
            />
            <span>{{ item.label }}</span>
          </span>
        </button>

        <!-- 用户自定义主题 -->
        <div
          v-for="item in customThemes"
          :key="item.name"
          class="group relative flex h-24 cursor-pointer flex-col justify-end overflow-hidden rounded-2xl p-3 text-left transition"
          :class="theme === item.name ? 'ring-2 ring-accent' : 'ring-1 ring-surface-edge hover:ring-accent-border'"
          :style="{
            background: `radial-gradient(circle at 25% 20%, oklch(0.5 ${item.accent.c} ${item.accent.h}), oklch(0.24 ${item.accent.c * 0.5} ${item.accent.h}))`,
          }"
          @click="setTheme(item.name)"
        >
          <div class="absolute top-2 right-2 flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              aria-label="编辑主题"
              class="flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white hover:bg-accent"
              @click.stop="openEditThemeEditor(item)"
            >
              <Pencil class="h-3 w-3" />
            </button>
            <button
              type="button"
              aria-label="删除主题"
              class="flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white hover:bg-status-down"
              @click.stop="deleteCustomTheme(item)"
            >
              <Trash2 class="h-3 w-3" />
            </button>
          </div>
          <span class="w-fit rounded-full bg-black/40 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
            {{ item.name }}
          </span>
        </div>
      </div>

      <!-- 色彩模式 -->
      <label class="flex flex-col gap-1.5 pt-1">
        <span class="text-xs text-text-subtle">色彩模式</span>
        <select
          :value="colorScheme"
          class="w-full rounded-xl bg-control px-3 py-2.5 text-sm text-text-primary ring-1 ring-control-edge focus:outline-none focus:ring-accent"
          @change="setColorScheme(($event.target as HTMLSelectElement).value as ColorScheme)"
        >
          <option value="system">跟随系统</option>
          <option value="light">浅色模式</option>
          <option value="dark">深色模式</option>
        </select>
      </label>
    </template>
  </div>
</template>
