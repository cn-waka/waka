<script setup lang="ts">
import { HOME_FOLDER, startpageSchema } from '@waka/core';
import { Download, RotateCcw, Upload } from 'lucide-vue-next';
import { ref } from 'vue';
import { useStartpageRuntime } from '../../../composables/usePlatform';
import { createStarterWidgets } from '../../../plugins/registry';

const { storage } = useStartpageRuntime();
const feedback = ref('');

function exportBackup() {
  const payload = storage.backup.exportJson();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
  a.href = url;
  a.download = `waka-startpage-backup-${stamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
  feedback.value = '备份文件已导出，可在插件端、桌面 Web 与手机 H5 间自由导入。';
}

async function importBackup(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text()) as { records: Record<string, never> };
    if (!parsed || typeof parsed.records !== 'object') {
      throw new Error('缺少 records 字段');
    }
    await storage.backup.importJson(parsed);
    feedback.value = '备份导入成功，所有配置与组件数据已即时生效！';
  } catch (err) {
    feedback.value = `导入失败：${err instanceof Error ? err.message : '文件格式无效'}`;
  } finally {
    input.value = '';
  }
}

async function resetStarterLayout() {
  await storage.set(startpageSchema.folderDetails.byId(HOME_FOLDER.id), {
    widgets: createStarterWidgets(),
  });
  feedback.value = '已恢复主页默认推荐布局。';
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <h2 class="text-2xl font-light tracking-wide text-text-primary">导入 & 导出</h2>

    <p class="text-sm leading-relaxed text-text-subtle">
      导出会将当前所有文件夹、组件位置与属性配置、待办清单、笔记、Tab Stash 以及自定义主题保存为一个本地 JSON 备份文件，便于在多台设备间迁移与恢复。
    </p>

    <div class="flex flex-wrap items-center gap-3 pt-1">
      <label
        class="flex cursor-pointer items-center gap-2 rounded-full bg-control px-5 py-2.5 text-xs font-medium text-text-primary ring-1 ring-control-edge transition hover:bg-control-hover"
      >
        <Upload class="h-4 w-4" />
        <span>导入配置</span>
        <input type="file" accept="application/json" class="hidden" @change="importBackup" />
      </label>

      <button
        type="button"
        class="flex items-center gap-2 rounded-full bg-control px-5 py-2.5 text-xs font-medium text-text-primary ring-1 ring-control-edge transition hover:bg-control-hover"
        @click="exportBackup"
      >
        <Download class="h-4 w-4" />
        <span>导出配置</span>
      </button>

      <button
        type="button"
        class="flex items-center gap-2 rounded-full bg-frosted px-4 py-2.5 text-xs text-text-subtle transition hover:text-text-primary"
        @click="resetStarterLayout"
      >
        <RotateCcw class="h-3.5 w-3.5" />
        <span>恢复默认主页布局</span>
      </button>
    </div>

    <p v-if="feedback" class="rounded-xl bg-frosted px-3.5 py-2 text-xs text-text-primary">{{ feedback }}</p>
  </div>
</template>
