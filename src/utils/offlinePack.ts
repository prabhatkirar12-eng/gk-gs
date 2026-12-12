import wikimediaCatalog from '../data/wikimediaSlideCatalog.json';
import type { LectureDeck } from '../types/lecture';

export const TOTAL_COURSE_LECTURES = 34;

const WIKIMEDIA_LOCAL_URLS: string[] = Object.values(
  wikimediaCatalog as Record<string, { localSrc?: string }>
)
  .map((entry) => entry.localSrc)
  .filter((src): src is string => Boolean(src));

export const OFFLINE_IMAGE_URLS: string[] = [
  '/assets/flat/hero-study-flat.png',
  '/assets/flat/progress-trophy-flat.png',
  '/assets/flat/subject-polity-flat.png',
  '/assets/flat/subject-geography-flat.png',
  '/assets/flat/subject-history-flat.png',
  '/assets/flat/subject-economics-flat.png',
  '/assets/flat/subject-static-gk-flat.png',
  '/assets/flat/subject-science-flat.png',
  '/assets/flat/geo-earth-layers-flat.png',
  '/assets/flat/geo-india-himalayas-flat.png',
  '/assets/flat/geo-india-rivers-flat.png',
  '/assets/flat/geo-india-soils-flat.png',
  '/assets/flat/geo-india-transport-flat.png',
  '/assets/flat/geo-world-winds-flat.png',
  '/src/assets/images/slide_polity_heritage_1797068234885.jpg',
  '/src/assets/images/slide_history_monuments_1797068236736.jpg',
  '/src/assets/images/slide_geography_landscape_1797068237119.jpg',
  '/src/assets/images/slide_economics_india_1797068236587.jpg',
  '/src/assets/images/slide_culture_temple_1797068239775.jpg',
  '/src/assets/images/slide_science_lab_1797068237621.jpg',
  ...WIKIMEDIA_LOCAL_URLS,
];

export type InstallPlatformMode =
  | 'installed'
  | 'android-native'
  | 'android-manual'
  | 'ios-safari'
  | 'iframe-open-tab'
  | 'desktop-native'
  | 'desktop-manual';

export interface InstallPlatformInput {
  userAgent: string;
  isStandalone: boolean;
  isInIframe: boolean;
  hasNativePrompt: boolean;
}

export function detectInstallPlatform(input: InstallPlatformInput): InstallPlatformMode {
  if (input.isStandalone) {
    return 'installed';
  }
  const ua = input.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isAndroid = /android/.test(ua);

  if (input.hasNativePrompt) {
    return isAndroid ? 'android-native' : 'desktop-native';
  }
  if (input.isInIframe) {
    return 'iframe-open-tab';
  }
  if (isIOS) {
    return 'ios-safari';
  }
  if (isAndroid) {
    return 'android-manual';
  }
  return 'desktop-manual';
}

export interface OfflinePackStatus {
  cachedCount: number;
  totalCount: number;
  percentage: number;
  isFullyOfflineReady: boolean;
  missingLectures: number[];
}

export function computeOfflinePackStatus(
  cachedLectureNumbers: number[],
  totalLectures: number = TOTAL_COURSE_LECTURES
): OfflinePackStatus {
  const safeTotal = Math.max(1, Math.floor(totalLectures));
  const validSet = new Set<number>();

  for (const num of cachedLectureNumbers) {
    if (typeof num === 'number' && Number.isInteger(num) && num >= 1 && num <= safeTotal) {
      validSet.add(num);
    }
  }

  const missingLectures: number[] = [];
  for (let i = 1; i <= safeTotal; i++) {
    if (!validSet.has(i)) {
      missingLectures.push(i);
    }
  }

  const cachedCount = validSet.size;
  const percentage = Math.round((cachedCount / safeTotal) * 100);

  return {
    cachedCount,
    totalCount: safeTotal,
    percentage,
    isFullyOfflineReady: cachedCount >= safeTotal,
    missingLectures,
  };
}

const OFFLINE_DB_NAME = 'parmar_offline_decks_v1';
const OFFLINE_STORE_NAME = 'decks';
const OFFLINE_DB_VERSION = 1;

function openOfflineDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(OFFLINE_STORE_NAME)) {
          db.createObjectStore(OFFLINE_STORE_NAME, { keyPath: 'lectureNumber' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getOfflineDeck(lectureNumber: number): Promise<LectureDeck | null> {
  const db = await openOfflineDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(OFFLINE_STORE_NAME, 'readonly');
      const store = tx.objectStore(OFFLINE_STORE_NAME);
      const req = store.get(lectureNumber);
      req.onsuccess = () => {
        const result = req.result as LectureDeck | undefined;
        resolve(result ?? null);
      };
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function saveOfflineDeck(deck: LectureDeck): Promise<void> {
  const db = await openOfflineDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(OFFLINE_STORE_NAME, 'readwrite');
      const store = tx.objectStore(OFFLINE_STORE_NAME);
      store.put(deck);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function listOfflineLectureNumbers(): Promise<number[]> {
  const db = await openOfflineDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(OFFLINE_STORE_NAME, 'readonly');
      const store = tx.objectStore(OFFLINE_STORE_NAME);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        const keys = Array.isArray(req.result)
          ? req.result
              .map((k) => Number(k))
              .filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL_COURSE_LECTURES)
              .sort((a, b) => a - b)
          : [];
        resolve(keys);
      };
      req.onerror = () => resolve([]);
      tx.oncomplete = () => db.close();
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function clearOfflineDecks(): Promise<void> {
  const db = await openOfflineDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(OFFLINE_STORE_NAME, 'readwrite');
      tx.objectStore(OFFLINE_STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
