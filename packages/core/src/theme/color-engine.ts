import { APCAcontrast, sRGBtoY } from 'apca-w3';
import { clampChroma, converter } from 'culori';
import type { ColorScheme, CustomTheme, OklchColor } from '../storage/schema';

export type ThemeMode = 'light' | 'dark';
export type ColorGamut = 'rgb' | 'p3';

export type BuiltinTheme = {
  name: string;
  label: string;
  accent: OklchColor;
  gradient: Record<ThemeMode, string>;
};

export type GeneratedPalette = {
  mode: ThemeMode;
  tokens: Record<string, string>;
};

const toRgb = converter('rgb');

export const BUILTIN_THEMES: readonly BuiltinTheme[] = [
  {
    name: 'Greenery',
    label: '森野绿',
    accent: { l: 0.38, c: 0.13, h: 160.26 },
    gradient: {
      dark: 'radial-gradient(circle at 18% 20%, oklch(0.36 0.11 155) 0%, oklch(0.2 0.06 162) 48%, oklch(0.14 0.03 175) 100%)',
      light: 'radial-gradient(circle at 18% 20%, oklch(0.95 0.04 152) 0%, oklch(0.91 0.05 160) 55%, oklch(0.88 0.04 170) 100%)',
    },
  },
  {
    name: 'Forest lake',
    label: '林湖青',
    accent: { l: 0.38, c: 0.114, h: 219.46 },
    gradient: {
      dark: 'radial-gradient(circle at 22% 18%, oklch(0.35 0.1 220) 0%, oklch(0.19 0.06 226) 50%, oklch(0.13 0.03 235) 100%)',
      light: 'radial-gradient(circle at 22% 18%, oklch(0.95 0.03 215) 0%, oklch(0.91 0.04 222) 55%, oklch(0.88 0.04 230) 100%)',
    },
  },
  {
    name: 'Mountains',
    label: '雪山蓝',
    accent: { l: 0.38, c: 0.1589, h: 251.13 },
    gradient: {
      dark: 'radial-gradient(circle at 75% 15%, oklch(0.36 0.12 252) 0%, oklch(0.2 0.07 256) 52%, oklch(0.13 0.04 265) 100%)',
      light: 'radial-gradient(circle at 75% 15%, oklch(0.95 0.03 248) 0%, oklch(0.9 0.05 252) 55%, oklch(0.87 0.04 260) 100%)',
    },
  },
  {
    name: 'Sakura',
    label: '绯樱粉',
    accent: { l: 0.38, c: 0.0838, h: 345.08 },
    gradient: {
      dark: 'radial-gradient(circle at 20% 20%, oklch(0.34 0.09 345) 0%, oklch(0.2 0.05 348) 52%, oklch(0.14 0.03 355) 100%)',
      light: 'radial-gradient(circle at 20% 20%, oklch(0.96 0.03 345) 0%, oklch(0.92 0.04 348) 55%, oklch(0.89 0.04 355) 100%)',
    },
  },
  {
    name: 'Sunflowers',
    label: '向日葵',
    accent: { l: 0.38, c: 0.0831, h: 209.0 },
    gradient: {
      dark: 'radial-gradient(circle at 70% 25%, oklch(0.35 0.08 209) 0%, oklch(0.2 0.05 212) 52%, oklch(0.14 0.03 218) 100%)',
      light: 'radial-gradient(circle at 70% 25%, oklch(0.96 0.03 205) 0%, oklch(0.92 0.04 209) 55%, oklch(0.89 0.03 214) 100%)',
    },
  },
  {
    name: 'Hygge',
    label: '极简暖灰',
    accent: { l: 0.38, c: 0.0063, h: 84.57 },
    gradient: {
      dark: 'radial-gradient(circle at 30% 20%, oklch(0.28 0.01 84) 0%, oklch(0.19 0.008 84) 55%, oklch(0.13 0.005 84) 100%)',
      light: 'radial-gradient(circle at 30% 20%, oklch(0.96 0.008 84) 0%, oklch(0.92 0.008 84) 55%, oklch(0.88 0.008 84) 100%)',
    },
  },
  {
    name: 'Maples',
    label: '秋枫红',
    accent: { l: 0.38, c: 0.1783, h: 32.38 },
    gradient: {
      dark: 'radial-gradient(circle at 22% 20%, oklch(0.35 0.12 32) 0%, oklch(0.2 0.07 28) 52%, oklch(0.13 0.03 24) 100%)',
      light: 'radial-gradient(circle at 22% 20%, oklch(0.96 0.04 36) 0%, oklch(0.91 0.05 32) 55%, oklch(0.88 0.04 28) 100%)',
    },
  },
  {
    name: 'Highlands',
    label: '高地琥珀',
    accent: { l: 0.38, c: 0.1611, h: 73.8 },
    gradient: {
      dark: 'radial-gradient(circle at 80% 20%, oklch(0.36 0.1 74) 0%, oklch(0.21 0.06 68) 52%, oklch(0.14 0.03 60) 100%)',
      light: 'radial-gradient(circle at 80% 20%, oklch(0.96 0.04 78) 0%, oklch(0.91 0.05 72) 55%, oklch(0.88 0.04 65) 100%)',
    },
  },
];

const PRIMITIVE_LS = [0.16, 0.22, 0.31, 0.35, 0.38, 0.45, 0.52, 0.61, 0.7, 0.78, 0.82, 0.87, 0.91, 0.98];

const round = (v: number, digits: number): number => {
  const m = 10 ** digits;
  return Math.round(v * m) / m;
};

const chromaWeight = (l: number): number => Math.sin(Math.PI * Math.min(1, Math.max(0, l))) ** 0.6;
const tintFade = (l: number): number => (l <= 0.6 ? 1 : 1 - ((l - 0.6) / (0.98 - 0.6)) * 0.7);
const byMode = (mode: ThemeMode, dark: number, light: number): number => (mode === 'dark' ? dark : light);
const withAlpha = (oklch: string, alpha: number): string => oklch.replace(/\)\s*$/, ` / ${alpha})`);

function fmtOklch(l: number, c: number, h: number, gamut: ColorGamut): string {
  const safeL = Math.min(0.99, Math.max(0.01, l));
  const clamped = clampChroma({ mode: 'oklch', l: safeL, c: Math.max(0, c), h }, 'oklch', gamut);
  return `oklch(${round(clamped.l ?? safeL, 4)} ${round(clamped.c ?? c, 4)} ${round(clamped.h ?? h, 2)})`;
}

function colorAt(h: number, c: number, l: number, gamut: ColorGamut): string {
  return fmtOklch(l, c * chromaWeight(l), h, gamut);
}

function tintedAt(h: number, c: number, l: number, gamut: ColorGamut): string {
  return colorAt(h, c * tintFade(l), l, gamut);
}

function apcaY(color: string): number {
  const rgb = toRgb(color);
  const clamp255 = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255);
  return sRGBtoY([clamp255(rgb?.r ?? 0), clamp255(rgb?.g ?? 0), clamp255(rgb?.b ?? 0)]);
}

function bestTextOn(fill: string, light: string, dark: string): string {
  const bgY = apcaY(fill);
  const lcLight = Math.abs(Number(APCAcontrast(apcaY(light), bgY)));
  const lcDark = Math.abs(Number(APCAcontrast(apcaY(dark), bgY)));
  return lcLight >= lcDark ? light : dark;
}

export function detectGamut(): ColorGamut {
  if (typeof window !== 'undefined' && window.matchMedia?.('(color-gamut: p3)').matches) {
    return 'p3';
  }
  return 'rgb';
}

export function resolveColorScheme(scheme: ColorScheme): ThemeMode {
  if (scheme !== 'system') return scheme;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

function pick(scale: readonly string[], index: number): string {
  return scale[index] ?? scale[0] ?? 'oklch(0.5 0 0)';
}

/**
 * 运行时 OKLCH + APCA 语义色阶生成器（源自 Anori color-engine 思路）
 */
export function buildPalette(accent: OklchColor, mode: ThemeMode, gamut: ColorGamut = detectGamut()): GeneratedPalette {
  const neutralChroma = Math.min(accent.c, 0.045);
  const surfaceChroma = Math.min(accent.c, 0.09);

  const neutral = PRIMITIVE_LS.map((l) => tintedAt(accent.h, neutralChroma, l, gamut));
  const accentScale = PRIMITIVE_LS.map((l) => colorAt(accent.h, accent.c, l, gamut));
  const success = PRIMITIVE_LS.map((l) => colorAt(150, 0.13, l, gamut));
  const danger = PRIMITIVE_LS.map((l) => colorAt(25, 0.16, l, gamut));

  const surfaceL = mode === 'dark' ? Math.min(0.45, Math.max(0.24, accent.l * 0.88)) : 0.93;
  const elevatedL = surfaceL + byMode(mode, 0.045, 0.03);
  const controlL = surfaceL + byMode(mode, 0.085, -0.045);
  const accentFill = colorAt(accent.h, accent.c, 0.61, gamut);
  const onAccent = bestTextOn(accentFill, pick(neutral, 13), pick(neutral, 0));

  const tokens: Record<string, string> = {
    surface: withAlpha(tintedAt(accent.h, surfaceChroma, surfaceL, gamut), mode === 'dark' ? 0.82 : 0.88),
    'surface-solid': tintedAt(accent.h, surfaceChroma, surfaceL, gamut),
    'surface-sunken': tintedAt(accent.h, surfaceChroma, byMode(mode, 0.22, 0.86), gamut),
    'surface-edge': withAlpha(
      tintedAt(accent.h, surfaceChroma, surfaceL + byMode(mode, 0.12, -0.08), gamut),
      mode === 'dark' ? 0.42 : 0.35,
    ),
    'surface-elevated': tintedAt(accent.h, surfaceChroma, elevatedL, gamut),
    control: tintedAt(accent.h, surfaceChroma, controlL, gamut),
    'control-hover': tintedAt(accent.h, surfaceChroma, controlL + byMode(mode, 0.04, -0.04), gamut),
    'control-edge': withAlpha(pick(neutral, byMode(mode, 11, 4)), 0.22),
    accent: accentFill,
    'accent-hover': colorAt(accent.h, accent.c, 0.66, gamut),
    'on-accent': onAccent,
    'accent-border': pick(accentScale, byMode(mode, 7, 5)),
    'text-primary': pick(neutral, byMode(mode, 13, 1)),
    'text-subtle': pick(neutral, byMode(mode, 10, 5)),
    'text-placeholder': pick(neutral, byMode(mode, 8, 7)),
    icon: pick(neutral, byMode(mode, 11, 4)),
    'status-up': pick(success, 7),
    'status-down': pick(danger, 7),
    frosted: withAlpha(pick(neutral, byMode(mode, 13, 11)), byMode(mode, 0.1, 0.35)),
    'frosted-strong': withAlpha(pick(neutral, byMode(mode, 13, 10)), byMode(mode, 0.18, 0.5)),
    divider: withAlpha(pick(neutral, byMode(mode, 13, 1)), 0.14),
    'ghost-hover': withAlpha(pick(neutral, byMode(mode, 13, 0)), byMode(mode, 0.08, 0.06)),
  };

  return { mode, tokens };
}

export function applyThemeToDocument(
  themeName: string,
  scheme: ColorScheme,
  customThemes: readonly CustomTheme[] = [],
  customBackgroundUrl?: string | null,
): GeneratedPalette {
  const fallbackTheme = BUILTIN_THEMES[0] as BuiltinTheme;
  const custom = customThemes.find((t) => t.name === themeName);
  const builtin = BUILTIN_THEMES.find((t) => t.name === themeName) ?? fallbackTheme;
  const accent = custom ? custom.accent : builtin.accent;
  const mode = resolveColorScheme(scheme);
  const palette = buildPalette(accent, mode);

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.themeMode = mode;
    root.classList.toggle('theme-hide-dot-pattern', Boolean(custom?.hideDotPattern));

    for (const [key, value] of Object.entries(palette.tokens)) {
      root.style.setProperty(`--ds-${key}`, value);
    }

    if (custom && customBackgroundUrl) {
      root.style.setProperty('--ds-page-bg', `url("${customBackgroundUrl}")`);
    } else if (custom) {
      const h = custom.accent.h;
      const c = Math.min(custom.accent.c, 0.12);
      const customGradient =
        mode === 'dark'
          ? `radial-gradient(circle at 20% 20%, oklch(0.34 ${c} ${h}) 0%, oklch(0.19 ${c * 0.55} ${h}) 52%, oklch(0.13 ${c * 0.3} ${h}) 100%)`
          : `radial-gradient(circle at 20% 20%, oklch(0.96 ${c * 0.3} ${h}) 0%, oklch(0.91 ${c * 0.4} ${h}) 55%, oklch(0.88 ${c * 0.3} ${h}) 100%)`;
      root.style.setProperty('--ds-page-bg', customGradient);
    } else {
      root.style.setProperty('--ds-page-bg', builtin.gradient[mode]);
    }

    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = palette.tokens['surface-solid'] ?? '';
  }

  return palette;
}
