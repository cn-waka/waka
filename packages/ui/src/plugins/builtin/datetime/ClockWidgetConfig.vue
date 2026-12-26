<script setup lang="ts">
import { ref } from 'vue';

export type ClockWidgetConfig = {
  city: string;
  timeZone: string;
  timeFormat: '24h' | '24h-sec' | '12h';
  showDate: boolean;
};

const props = defineProps<{
  instanceId?: string;
  widgetId: string;
  currentConfig?: ClockWidgetConfig;
  saveConfiguration: (config: ClockWidgetConfig) => void | Promise<void>;
}>();

const COMMON_TIMEZONES = [
  { label: '上海 / 北京 (Asia/Shanghai)', value: 'Asia/Shanghai' },
  { label: '东京 (Asia/Tokyo)', value: 'Asia/Tokyo' },
  { label: '新加坡 (Asia/Singapore)', value: 'Asia/Singapore' },
  { label: '伦敦 (Europe/London)', value: 'Europe/London' },
  { label: '华沙 / 柏林 (Europe/Warsaw)', value: 'Europe/Warsaw' },
  { label: '纽约 (America/New_York)', value: 'America/New_York' },
  { label: '旧金山 (America/Los_Angeles)', value: 'America/Los_Angeles' },
  { label: '悉尼 (Australia/Sydney)', value: 'Australia/Sydney' },
];

const city = ref(props.currentConfig?.city ?? 'Shanghai');
const timeZone = ref(
  props.currentConfig?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'Asia/Shanghai',
);
const timeFormat = ref<ClockWidgetConfig['timeFormat']>(props.currentConfig?.timeFormat ?? '24h');
const showDate = ref(props.currentConfig?.showDate ?? true);

function handleSubmit() {
  void props.saveConfiguration({
    city: city.value.trim(),
    timeZone: timeZone.value.trim() || 'Asia/Shanghai',
    timeFormat: timeFormat.value,
    showDate: showDate.value,
  });
}
</script>

<template>
  <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">城市 / 标签名称</span>
      <input
        v-model="city"
        type="text"
        placeholder="例如：上海 / Tokyo"
        class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge placeholder:text-text-placeholder focus:outline-none focus:ring-accent"
      />
    </label>

    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">时区（IANA 时区名）</span>
      <select
        v-model="timeZone"
        class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge focus:outline-none focus:ring-accent"
      >
        <option v-for="tz in COMMON_TIMEZONES" :key="tz.value" :value="tz.value">{{ tz.label }}</option>
      </select>
    </label>

    <label class="flex flex-col gap-1.5">
      <span class="text-xs text-text-subtle">时间格式</span>
      <select
        v-model="timeFormat"
        class="rounded-xl bg-control px-3 py-2 text-sm text-text-primary ring-1 ring-control-edge focus:outline-none focus:ring-accent"
      >
        <option value="24h">24 小时制（20:16）</option>
        <option value="24h-sec">24 小时制带秒（20:16:08）</option>
        <option value="12h">12 小时制（8:16 PM）</option>
      </select>
    </label>

    <label class="flex cursor-pointer items-center gap-2.5 text-sm text-text-primary">
      <input v-model="showDate" type="checkbox" class="h-4 w-4 accent-[var(--ds-accent)]" />
      <span>显示日期与星期</span>
    </label>

    <div class="mt-2 flex justify-center">
      <button
        type="submit"
        class="rounded-full bg-accent px-8 py-2 text-sm font-medium text-on-accent transition hover:bg-accent-hover"
      >
        保存
      </button>
    </div>
  </form>
</template>
