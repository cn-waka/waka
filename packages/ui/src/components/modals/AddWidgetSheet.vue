<script setup lang="ts">
import { ChevronLeft, Plus, Search } from 'lucide-vue-next';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useStartpageRuntime } from '../../composables/usePlatform';
import { resolveResizeBounds, type WidgetDefinition } from '../../plugins/define';
import { getAvailablePlugins } from '../../plugins/registry';
import AdaptiveSheet from './AdaptiveSheet.vue';

const props = defineProps<{
  open: boolean;
  isMobile: boolean;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
  select: [payload: { pluginId: string; widget: WidgetDefinition; configuration: Record<string, unknown> }];
}>();

const { platform } = useStartpageRuntime();
const { t } = useI18n();

const query = ref('');
const pendingChoice = ref<{ pluginId: string; widget: WidgetDefinition } | null>(null);
const configError = ref('');

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) {
      query.value = '';
      pendingChoice.value = null;
      configError.value = '';
    }
  },
);

const plugins = computed(() => {
  const q = query.value.trim().toLowerCase();
  const list = getAvailablePlugins(platform);
  if (!q) return list;
  return list
    .map((p) => ({
      ...p,
      widgets: p.widgets.filter(
        (w) =>
          p.name.toLowerCase().includes(q) ||
          t(w.nameKey).toLowerCase().includes(q) ||
          (w.description?.toLowerCase().includes(q) ?? false),
      ),
    }))
    .filter((p) => p.widgets.length > 0);
});

const inConfigStep = computed(() => Boolean(pendingChoice.value?.widget.configurationScreen));

function onPickWidget(pluginId: string, widget: WidgetDefinition) {
  configError.value = '';
  if (!widget.configurationScreen) {
    emit('select', {
      pluginId,
      widget,
      configuration: { ...widget.defaultConfig },
    });
    emit('update:open', false);
    return;
  }
  pendingChoice.value = { pluginId, widget };
}

function handleSaveNewConfig(nextConfig: Record<string, unknown>) {
  if (!pendingChoice.value) return;
  try {
    const encoded = pendingChoice.value.widget.encode(nextConfig);
    emit('select', {
      pluginId: pendingChoice.value.pluginId,
      widget: pendingChoice.value.widget,
      configuration: encoded,
    });
    emit('update:open', false);
  } catch (err) {
    console.error('Invalid new widget configuration:', err);
    configError.value = t('configInvalid');
  }
}
</script>

<template>
  <AdaptiveSheet
    :open="open"
    :is-mobile="isMobile"
    :title="inConfigStep ? t('configureWidget') : t('addWidget')"
    @update:open="emit('update:open', $event)"
  >
    <template v-if="inConfigStep" #header-leading>
      <button
        type="button"
        :aria-label="t('back')"
        class="flex h-8 w-8 items-center justify-center rounded-xl text-icon transition hover:bg-frosted"
        @click="pendingChoice = null"
      >
        <ChevronLeft class="h-4 w-4" />
      </button>
    </template>

    <!-- 第二步：填写该组件专属属性 -->
    <div v-if="inConfigStep && pendingChoice?.widget.configurationScreen" class="flex flex-col gap-3">
      <div
        v-if="configError"
        class="rounded-xl bg-status-down/15 px-3.5 py-2 text-xs text-status-down ring-1 ring-status-down/30"
      >
        {{ configError }}
      </div>
      <component
        :is="pendingChoice.widget.configurationScreen"
        :widget-id="pendingChoice.widget.id"
        :current-config="pendingChoice.widget.defaultConfig"
        :save-configuration="handleSaveNewConfig"
      />
    </div>

    <!-- 第一步：搜索并选择小部件 -->
    <div v-else class="flex flex-col gap-5">
      <div class="relative">
        <Search class="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-placeholder" />
        <input
          v-model="query"
          type="text"
          :placeholder="t('searchPlaceholder')"
          class="w-full rounded-xl bg-control py-2 pr-3 pl-9 text-sm text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
        />
      </div>

      <section v-for="plugin in plugins" :key="plugin.id" class="flex flex-col gap-2">
        <h4 class="text-xs font-medium tracking-wider text-text-subtle uppercase">
          {{ plugin.name }}
        </h4>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            v-for="widget in plugin.widgets"
            :key="widget.id"
            type="button"
            class="flex items-start justify-between gap-3 rounded-2xl bg-surface-elevated p-3.5 text-left ring-1 ring-surface-edge transition hover:bg-control"
            @click="onPickWidget(plugin.id, widget)"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-sm font-medium text-text-primary">{{ t(widget.nameKey) }}</span>
                <span class="rounded-md bg-frosted px-1.5 py-0.5 text-[10px] tabular-nums text-text-subtle">
                  {{ widget.appearance.size.width }}×{{ widget.appearance.size.height }}
                </span>
                <span
                  v-if="resolveResizeBounds(widget.appearance.resizable).enabled"
                  class="rounded-md bg-accent/15 px-1.5 py-0.5 text-[10px] text-accent"
                >
                  可缩放
                </span>
              </div>
              <div v-if="widget.description" class="mt-1 line-clamp-2 text-xs text-text-subtle">
                {{ widget.description }}
              </div>
            </div>
            <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent">
              <Plus class="h-4 w-4" />
            </span>
          </button>
        </div>
      </section>

      <p v-if="plugins.length === 0" class="py-6 text-center text-xs text-text-placeholder">
        未找到匹配的小部件
      </p>
    </div>
  </AdaptiveSheet>
</template>
