<script setup lang="ts">
import type { WidgetInFolder } from '@waka/core';
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { resolveWidgetDefinition } from '../../plugins/registry';
import AdaptiveSheet from './AdaptiveSheet.vue';

const props = defineProps<{
  widget: WidgetInFolder | null;
  isMobile: boolean;
}>();

const emit = defineEmits<{
  close: [];
  save: [payload: { instanceId: string; configuration: Record<string, unknown> }];
}>();

const { t } = useI18n();
const saveError = ref('');

watch(
  () => props.widget?.instanceId,
  () => {
    saveError.value = '';
  },
);

const resolved = computed(() =>
  props.widget ? resolveWidgetDefinition(props.widget.pluginId, props.widget.widgetId) : null,
);

const configScreen = computed(() => resolved.value?.widget.configurationScreen ?? null);

const currentConfig = computed(() => {
  if (!props.widget || !resolved.value) return undefined;
  try {
    return resolved.value.widget.decode(props.widget.configuration);
  } catch {
    return resolved.value.widget.defaultConfig;
  }
});

function handleSave(nextConfig: Record<string, unknown>) {
  if (!props.widget || !resolved.value) return;
  try {
    const encoded = resolved.value.widget.encode(nextConfig);
    saveError.value = '';
    emit('save', { instanceId: props.widget.instanceId, configuration: encoded });
    emit('close');
  } catch (err) {
    console.error('Failed to validate widget configuration:', err);
    saveError.value = t('configInvalid');
  }
}
</script>

<template>
  <AdaptiveSheet
    :open="Boolean(widget && configScreen)"
    :is-mobile="isMobile"
    :title="t('editWidget')"
    @update:open="if (!$event) emit('close');"
  >
    <div v-if="widget && configScreen" class="flex flex-col gap-3">
      <div
        v-if="saveError"
        class="rounded-xl bg-status-down/15 px-3.5 py-2 text-xs text-status-down ring-1 ring-status-down/30"
      >
        {{ saveError }}
      </div>

      <component
        :is="configScreen"
        :key="widget.instanceId"
        :instance-id="widget.instanceId"
        :widget-id="widget.widgetId"
        :current-config="currentConfig"
        :save-configuration="handleSave"
      />
    </div>
  </AdaptiveSheet>
</template>
