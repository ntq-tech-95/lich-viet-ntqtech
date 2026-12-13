import { Capacitor } from '@capacitor/core';
import { WidgetSync } from './weather';

export type WidgetThemeId = 'lacquer' | 'jade' | 'midnight' | 'glass';

export interface WidgetConfig {
  theme: WidgetThemeId;
  /** Độ đậm nền Widget từ 0 (trong suốt hoàn toàn) đến 100 (đậm nét) */
  opacity: number;
  compactMode: boolean;
  showHeader: boolean;
  showHoangDaoHours: boolean;
  showCountdown: boolean;
  showWeather: boolean;
  showProverb: boolean;
}

export const DEFAULT_WIDGET_CONFIG: WidgetConfig = {
  theme: 'lacquer',
  opacity: 90,
  compactMode: false,
  showHeader: true,
  showHoangDaoHours: true,
  showCountdown: true,
  showWeather: true,
  showProverb: true,
};

export interface WidgetThemeMeta {
  id: WidgetThemeId;
  name: string;
  previewGradient: string;
  rgbFrom: [number, number, number];
  rgbVia: [number, number, number];
  rgbTo: [number, number, number];
  borderRgb: [number, number, number];
}

export const WIDGET_THEMES: WidgetThemeMeta[] = [
  {
    id: 'lacquer',
    name: 'Đỏ Sơn Mài',
    previewGradient: 'linear-gradient(135deg, #8f1212, #b91c1c, #b45309)',
    rgbFrom: [143, 18, 18],
    rgbVia: [185, 28, 28],
    rgbTo: [180, 83, 9],
    borderRgb: [253, 230, 138],
  },
  {
    id: 'jade',
    name: 'Ngọc Bích',
    previewGradient: 'linear-gradient(135deg, #064e3b, #047857, #0f766e)',
    rgbFrom: [6, 78, 59],
    rgbVia: [4, 120, 87],
    rgbTo: [15, 118, 110],
    borderRgb: [167, 243, 208],
  },
  {
    id: 'midnight',
    name: 'Đêm Huyền',
    previewGradient: 'linear-gradient(135deg, #0f172a, #1e293b, #312e81)',
    rgbFrom: [15, 23, 42],
    rgbVia: [30, 41, 59],
    rgbTo: [49, 46, 129],
    borderRgb: [199, 210, 254],
  },
  {
    id: 'glass',
    name: 'Kính Mờ Tối Giản',
    previewGradient: 'linear-gradient(135deg, #18181b, #27272a, #3f3f46)',
    rgbFrom: [24, 24, 27],
    rgbVia: [39, 39, 42],
    rgbTo: [63, 63, 70],
    borderRgb: [255, 255, 255],
  },
];

export const WIDGET_CONFIG_STORAGE_KEY = 'lich-viet-widget-config-v1';
export const WIDGET_CONFIG_EVENT = 'lich-viet-widget-config-changed';

export function clampOpacity(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_WIDGET_CONFIG.opacity;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getWidgetThemeMeta(themeId: WidgetThemeId): WidgetThemeMeta {
  return WIDGET_THEMES.find((t) => t.id === themeId) ?? WIDGET_THEMES[0];
}

export function buildWidgetBackgroundCss(themeId: WidgetThemeId, opacity: number): {
  background: string;
  borderColor: string;
} {
  const meta = getWidgetThemeMeta(themeId);
  const alpha = clampOpacity(opacity) / 100;
  const borderAlpha = Math.max(0.18, Math.min(0.65, alpha * 0.7));
  return {
    background: `linear-gradient(135deg, rgba(${meta.rgbFrom.join(',')}, ${alpha}), rgba(${meta.rgbVia.join(',')}, ${alpha}), rgba(${meta.rgbTo.join(',')}, ${alpha}))`,
    borderColor: `rgba(${meta.borderRgb.join(',')}, ${borderAlpha})`,
  };
}

export function loadWidgetConfig(): WidgetConfig {
  try {
    const raw = localStorage.getItem(WIDGET_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_WIDGET_CONFIG };
    const parsed = JSON.parse(raw) as Partial<WidgetConfig>;
    const validTheme: WidgetThemeId =
      parsed.theme === 'lacquer' ||
      parsed.theme === 'jade' ||
      parsed.theme === 'midnight' ||
      parsed.theme === 'glass'
        ? parsed.theme
        : DEFAULT_WIDGET_CONFIG.theme;

    return {
      theme: validTheme,
      opacity:
        typeof parsed.opacity === 'number'
          ? clampOpacity(parsed.opacity)
          : DEFAULT_WIDGET_CONFIG.opacity,
      compactMode:
        typeof parsed.compactMode === 'boolean'
          ? parsed.compactMode
          : DEFAULT_WIDGET_CONFIG.compactMode,
      showHeader:
        typeof parsed.showHeader === 'boolean'
          ? parsed.showHeader
          : DEFAULT_WIDGET_CONFIG.showHeader,
      showHoangDaoHours:
        typeof parsed.showHoangDaoHours === 'boolean'
          ? parsed.showHoangDaoHours
          : DEFAULT_WIDGET_CONFIG.showHoangDaoHours,
      showCountdown:
        typeof parsed.showCountdown === 'boolean'
          ? parsed.showCountdown
          : DEFAULT_WIDGET_CONFIG.showCountdown,
      showWeather:
        typeof parsed.showWeather === 'boolean'
          ? parsed.showWeather
          : DEFAULT_WIDGET_CONFIG.showWeather,
      showProverb:
        typeof parsed.showProverb === 'boolean'
          ? parsed.showProverb
          : DEFAULT_WIDGET_CONFIG.showProverb,
    };
  } catch {
    return { ...DEFAULT_WIDGET_CONFIG };
  }
}

export async function saveAndSyncWidgetConfig(config: WidgetConfig): Promise<void> {
  const normalized: WidgetConfig = {
    ...config,
    opacity: clampOpacity(config.opacity),
  };

  try {
    localStorage.setItem(WIDGET_CONFIG_STORAGE_KEY, JSON.stringify(normalized));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(WIDGET_CONFIG_EVENT, { detail: normalized }));
    }
  } catch {
    // Ignore storage write error
  }

  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
    try {
      await WidgetSync.syncConfig({
        theme: normalized.theme,
        opacity: normalized.opacity,
        compactMode: normalized.compactMode,
        showHeader: normalized.showHeader,
        showHoangDaoHours: normalized.showHoangDaoHours,
        showCountdown: normalized.showCountdown,
        showWeather: normalized.showWeather,
        showProverb: normalized.showProverb,
      });
    } catch {
      // Bỏ qua nếu thiết bị chưa gắn widget
    }
  }
}
