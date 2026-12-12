export type DeviceReadingMode = 'auto' | 'android' | 'laptop';
export type EffectiveDeviceLayout = 'android' | 'laptop';
export type ReadingFontScale = 'normal' | 'large' | 'xlarge';
export type ReadingTone = 'warm' | 'paper' | 'contrast';

export interface ReadingPreferences {
  deviceMode: DeviceReadingMode;
  fontScale: ReadingFontScale;
  readingTone: ReadingTone;
}

export const DEFAULT_READING_PREFERENCES: ReadingPreferences = {
  deviceMode: 'auto',
  fontScale: 'normal',
  readingTone: 'warm',
};

export function resolveEffectiveLayout(
  deviceMode: DeviceReadingMode,
  viewportWidth: number
): EffectiveDeviceLayout {
  if (deviceMode === 'android') return 'android';
  if (deviceMode === 'laptop') return 'laptop';
  return viewportWidth < 768 ? 'android' : 'laptop';
}

export function sanitizeReadingPreferences(
  raw: Partial<ReadingPreferences> | null | undefined
): ReadingPreferences {
  if (!raw) return { ...DEFAULT_READING_PREFERENCES };

  const deviceMode: DeviceReadingMode =
    raw.deviceMode === 'android' ||
    raw.deviceMode === 'laptop' ||
    raw.deviceMode === 'auto'
      ? raw.deviceMode
      : 'auto';

  const fontScale: ReadingFontScale =
    raw.fontScale === 'normal' ||
    raw.fontScale === 'large' ||
    raw.fontScale === 'xlarge'
      ? raw.fontScale
      : 'normal';

  const readingTone: ReadingTone =
    raw.readingTone === 'warm' ||
    raw.readingTone === 'paper' ||
    raw.readingTone === 'contrast'
      ? raw.readingTone
      : 'warm';

  return { deviceMode, fontScale, readingTone };
}

export interface ReadingStyleTokens {
  fontScaleMultiplier: number;
  lineHeight: number;
  canvasBg: string;
  inkPrimary: string;
  inkSecondary: string;
}

export function getReadingStyleTokens(
  fontScale: ReadingFontScale,
  readingTone: ReadingTone
): ReadingStyleTokens {
  const fontScaleMultiplier =
    fontScale === 'xlarge' ? 1.2 : fontScale === 'large' ? 1.1 : 1;
  const lineHeight =
    fontScale === 'xlarge' ? 1.88 : fontScale === 'large' ? 1.8 : 1.72;

  if (readingTone === 'paper') {
    return {
      fontScaleMultiplier,
      lineHeight,
      canvasBg: '#FBF7EE',
      inkPrimary: '#1F1B16',
      inkSecondary: '#4B4339',
    };
  }

  if (readingTone === 'contrast') {
    return {
      fontScaleMultiplier,
      lineHeight,
      canvasBg: '#F4F6F9',
      inkPrimary: '#0F172A',
      inkSecondary: '#334155',
    };
  }

  return {
    fontScaleMultiplier,
    lineHeight,
    canvasBg: '#F8F3F5',
    inkPrimary: '#25151E',
    inkSecondary: '#513342',
  };
}
