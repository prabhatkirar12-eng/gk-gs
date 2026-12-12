import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_READING_PREFERENCES,
  getReadingStyleTokens,
  resolveEffectiveLayout,
  sanitizeReadingPreferences,
  type DeviceReadingMode,
  type EffectiveDeviceLayout,
  type ReadingFontScale,
  type ReadingPreferences,
  type ReadingStyleTokens,
  type ReadingTone,
} from '../utils/readingLayout';

const READING_PREFS_STORAGE_KEY = 'parmar_reading_prefs_v1';

function readStoredPrefs(): ReadingPreferences {
  if (typeof window === 'undefined') return { ...DEFAULT_READING_PREFERENCES };
  try {
    const raw = window.localStorage.getItem(READING_PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_READING_PREFERENCES };
    return sanitizeReadingPreferences(JSON.parse(raw) as Partial<ReadingPreferences>);
  } catch {
    return { ...DEFAULT_READING_PREFERENCES };
  }
}

export interface UseReadingPreferencesResult {
  preferences: ReadingPreferences;
  effectiveLayout: EffectiveDeviceLayout;
  viewportWidth: number;
  styleTokens: ReadingStyleTokens;
  setDeviceMode: (mode: DeviceReadingMode) => void;
  setFontScale: (scale: ReadingFontScale) => void;
  setReadingTone: (tone: ReadingTone) => void;
}

export function useReadingPreferences(): UseReadingPreferencesResult {
  const [preferences, setPreferences] = useState<ReadingPreferences>(() =>
    readStoredPrefs()
  );
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 390
  );

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const persist = useCallback((next: ReadingPreferences) => {
    setPreferences(next);
    try {
      window.localStorage.setItem(READING_PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const setDeviceMode = useCallback(
    (deviceMode: DeviceReadingMode) => {
      persist({ ...preferences, deviceMode });
    },
    [persist, preferences]
  );

  const setFontScale = useCallback(
    (fontScale: ReadingFontScale) => {
      persist({ ...preferences, fontScale });
    },
    [persist, preferences]
  );

  const setReadingTone = useCallback(
    (readingTone: ReadingTone) => {
      persist({ ...preferences, readingTone });
    },
    [persist, preferences]
  );

  const effectiveLayout = useMemo(
    () => resolveEffectiveLayout(preferences.deviceMode, viewportWidth),
    [preferences.deviceMode, viewportWidth]
  );

  const styleTokens = useMemo(
    () => getReadingStyleTokens(preferences.fontScale, preferences.readingTone),
    [preferences.fontScale, preferences.readingTone]
  );

  return {
    preferences,
    effectiveLayout,
    viewportWidth,
    styleTokens,
    setDeviceMode,
    setFontScale,
    setReadingTone,
  };
}
