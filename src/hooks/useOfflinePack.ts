import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadLectureDeck } from '../data/loader';
import {
  clearOfflineDecks,
  computeOfflinePackStatus,
  listOfflineLectureNumbers,
  OFFLINE_IMAGE_URLS,
  TOTAL_COURSE_LECTURES,
  type OfflinePackStatus,
} from '../utils/offlinePack';

export interface UseOfflinePackResult {
  status: OfflinePackStatus;
  downloading: boolean;
  downloadError: string | null;
  lastUpdatedAt: string | null;
  refreshOfflineStatus: () => Promise<void>;
  downloadAllOffline: () => Promise<void>;
  clearOfflineCache: () => Promise<void>;
  isLectureCached: (lectureNumber: number) => boolean;
}

const OFFLINE_META_KEY = 'parmar_offline_pack_meta_v1';

export function useOfflinePack(): UseOfflinePackResult {
  const [cachedLectures, setCachedLectures] = useState<number[]>([]);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(OFFLINE_META_KEY);
    } catch {
      return null;
    }
  });

  const refreshOfflineStatus = useCallback(async () => {
    const nums = await listOfflineLectureNumbers();
    setCachedLectures(nums);
  }, []);

  useEffect(() => {
    void refreshOfflineStatus();
  }, [refreshOfflineStatus]);

  const status = useMemo(
    () => computeOfflinePackStatus(cachedLectures, TOTAL_COURSE_LECTURES),
    [cachedLectures]
  );

  const cachedSet = useMemo(() => new Set(cachedLectures), [cachedLectures]);

  const isLectureCached = useCallback(
    (lectureNumber: number) => cachedSet.has(lectureNumber),
    [cachedSet]
  );

  const downloadAllOffline = useCallback(async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(null);

    try {
      const currentNums = await listOfflineLectureNumbers();
      const currentStatus = computeOfflinePackStatus(
        currentNums,
        TOTAL_COURSE_LECTURES
      );
      const targets =
        currentStatus.missingLectures.length > 0
          ? currentStatus.missingLectures
          : Array.from({ length: TOTAL_COURSE_LECTURES }, (_, i) => i + 1);

      const batchSize = 4;
      const accumulated = new Set<number>(currentNums);

      for (let i = 0; i < targets.length; i += batchSize) {
        const batch = targets.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (lectureNumber) => {
            await loadLectureDeck(lectureNumber);
            accumulated.add(lectureNumber);
          })
        );
        setCachedLectures(Array.from(accumulated).sort((a, b) => a - b));
      }

      // Best-effort warm local study images so offline visuals load cleanly
      await Promise.allSettled(
        OFFLINE_IMAGE_URLS.map((url) =>
          fetch(url, { cache: 'force-cache' }).catch(() => undefined)
        )
      );

      const now = new Date().toISOString();
      setLastUpdatedAt(now);
      try {
        window.localStorage.setItem(OFFLINE_META_KEY, now);
      } catch {
        // Ignore storage quota issues
      }
      await refreshOfflineStatus();
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : 'ऑफ़लाइन पैक डाउनलोड करने में दिक्कत आई। कृपया इंटरनेट जाँचें।'
      );
    } finally {
      setDownloading(false);
    }
  }, [downloading, refreshOfflineStatus]);

  const clearOfflineCache = useCallback(async () => {
    await clearOfflineDecks();
    setCachedLectures([]);
    setLastUpdatedAt(null);
    try {
      window.localStorage.removeItem(OFFLINE_META_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    status,
    downloading,
    downloadError,
    lastUpdatedAt,
    refreshOfflineStatus,
    downloadAllOffline,
    clearOfflineCache,
    isLectureCached,
  };
}
