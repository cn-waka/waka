import { startpageSchema } from '@waka/core';
import { useWindowSize } from '@vueuse/core';
import { computed, watchEffect } from 'vue';
import { useStorageCell } from './useStorage';

export type ViewportMode = 'mobile' | 'tablet' | 'desktop';

export function useViewportMode() {
  const { width, height } = useWindowSize();
  const autoCompact = useStorageCell(startpageSchema.automaticCompactMode);
  const manualCompact = useStorageCell(startpageSchema.compactMode);
  const compactThreshold = useStorageCell(startpageSchema.automaticCompactModeThreshold);
  const sidebarOrientationSetting = useStorageCell(startpageSchema.sidebarOrientation);

  const mode = computed<ViewportMode>(() => {
    if (width.value < 768) return 'mobile';
    if (width.value < 1024) return 'tablet';
    return 'desktop';
  });

  const isMobile = computed(() => mode.value === 'mobile');

  const isCompact = computed(() => {
    if (autoCompact.value.value) {
      const refWidth =
        typeof window !== 'undefined' && window.screen?.width ? Math.min(window.screen.width, width.value) : width.value;
      return refWidth < compactThreshold.value.value;
    }
    return manualCompact.value.value;
  });

  const resolvedSidebarOrientation = computed<'vertical' | 'horizontal'>(() => {
    const pref = sidebarOrientationSetting.value.value;
    if (pref === 'vertical' || pref === 'horizontal') return pref;
    return width.value >= height.value ? 'vertical' : 'horizontal';
  });

  const sizeSettings = computed(() => ({
    blockSize: isCompact.value ? 148 : 176,
    minBlockSize: isCompact.value ? 124 : 148,
    gapSize: isCompact.value ? 12 : 14,
  }));

  watchEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('compact-mode-active', isCompact.value);
    }
  });

  return {
    width,
    height,
    mode,
    isMobile,
    isCompact,
    resolvedSidebarOrientation,
    sizeSettings,
  };
}
