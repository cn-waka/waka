<script setup lang="ts">
import { X } from 'lucide-vue-next';
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui';

defineProps<{
  open: boolean;
  title: string;
  isMobile: boolean;
}>();

const emit = defineEmits<{
  'update:open': [value: boolean];
}>();
</script>

<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs" />
      <DialogContent
        class="fixed z-50 flex flex-col overflow-hidden bg-surface-solid text-text-primary shadow-2xl ring-1 ring-surface-edge focus:outline-none"
        :class="
          isMobile
            ? 'pb-safe inset-x-0 bottom-0 max-h-[85dvh] rounded-t-3xl'
            : 'top-1/2 left-1/2 max-h-[84dvh] w-[min(92vw,580px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl'
        "
      >
        <div v-if="isMobile" class="mx-auto mt-2.5 h-1 w-10 rounded-full bg-frosted-strong" />

        <div class="flex items-center justify-between gap-2 border-b border-divider px-5 py-4">
          <div class="flex min-w-0 items-center gap-2">
            <slot name="header-leading" />
            <DialogTitle class="truncate text-lg font-light tracking-wide text-text-primary">
              {{ title }}
            </DialogTitle>
          </div>
          <DialogClose
            aria-label="关闭"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-icon transition hover:bg-frosted"
          >
            <X class="h-4 w-4" />
          </DialogClose>
        </div>

        <div class="flex-1 overflow-y-auto p-5">
          <slot />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
