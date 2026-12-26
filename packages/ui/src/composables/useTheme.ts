import { applyThemeToDocument, startpageSchema } from '@waka/core';
import { usePreferredColorScheme } from '@vueuse/core';
import { onScopeDispose, ref, watch, watchEffect } from 'vue';
import { useStartpageRuntime } from './usePlatform';
import { useStorageCell } from './useStorage';

export function useStartpageTheme() {
  const { platform } = useStartpageRuntime();
  const theme = useStorageCell(startpageSchema.theme);
  const customThemes = useStorageCell(startpageSchema.customThemes);
  const colorScheme = useStorageCell(startpageSchema.colorScheme);
  const systemPreference = usePreferredColorScheme();

  const customBgUrl = ref<string | null>(null);

  function revokeBgUrl() {
    if (customBgUrl.value) {
      URL.revokeObjectURL(customBgUrl.value);
      customBgUrl.value = null;
    }
  }
  onScopeDispose(revokeBgUrl);

  watch(
    [theme.value, customThemes.value],
    async ([themeName, customs]) => {
      revokeBgUrl();
      const matched = customs.find((t) => t.name === themeName);
      if (matched?.backgroundFilePath) {
        const blob = await platform.files.read(matched.backgroundFilePath);
        if (blob) {
          customBgUrl.value = URL.createObjectURL(blob);
        }
      }
    },
    { immediate: true },
  );

  watchEffect(() => {
    void systemPreference.value;
    applyThemeToDocument(
      theme.value.value,
      colorScheme.value.value,
      customThemes.value.value,
      customBgUrl.value,
    );
  });

  return {
    theme: theme.value,
    setTheme: theme.set,
    colorScheme: colorScheme.value,
    setColorScheme: colorScheme.set,
  };
}
