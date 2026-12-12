import type {
  LearningProgressState,
  LectureDeck,
  LectureManifestEntry,
} from '../types/lecture';
import { getOfflineDeck, saveOfflineDeck } from '../utils/offlinePack';
import manifestData from './manifest.json';

export const MANIFEST: LectureManifestEntry[] = manifestData as LectureManifestEntry[];

export const PROGRESS_STORAGE_KEY = 'parmar_ntpc_progress_v2';

const deckLoaders = import.meta.glob('./lectures/lecture-*.json') as Record<
  string,
  () => Promise<{ default: LectureDeck } | LectureDeck>
>;

const memoryDeckCache = new Map<number, LectureDeck>();

export async function loadLectureDeck(lectureNumber: number): Promise<LectureDeck> {
  const mem = memoryDeckCache.get(lectureNumber);
  if (mem) {
    return mem;
  }

  const isOffline =
    typeof navigator !== 'undefined' && navigator.onLine === false;

  if (isOffline) {
    const cachedOffline = await getOfflineDeck(lectureNumber);
    if (cachedOffline) {
      memoryDeckCache.set(lectureNumber, cachedOffline);
      return cachedOffline;
    }
  }

  const padded = String(lectureNumber).padStart(2, '0');
  const key = `./lectures/lecture-${padded}.json`;
  const loader = deckLoaders[key];
  if (!loader) {
    throw new Error(`लेक्चर ${padded} नहीं मिला।`);
  }

  try {
    const mod = await loader();
    const deck = 'default' in mod ? mod.default : mod;
    memoryDeckCache.set(lectureNumber, deck);
    void saveOfflineDeck(deck);
    return deck;
  } catch {
    const fallbackOffline = await getOfflineDeck(lectureNumber);
    if (fallbackOffline) {
      memoryDeckCache.set(lectureNumber, fallbackOffline);
      return fallbackOffline;
    }
    throw new Error(
      `लेक्चर ${padded} अभी ऑफ़लाइन सेव नहीं है। इंटरनेट चालू करके 'सभी 34 लेक्चर ऑफ़लाइन डाउनलोड करें' दबाएँ।`
    );
  }
}

export function getDefaultProgress(): LearningProgressState {
  return {
    completedLectures: [],
    lastOpenedLecture: 1,
    lastSlideByLecture: { 1: 1 },
    updatedAt: new Date().toISOString(),
  };
}

export function getProgressStorageKey(uid?: string | null): string {
  return uid ? `${PROGRESS_STORAGE_KEY}_${uid}` : `${PROGRESS_STORAGE_KEY}_guest`;
}

export function sanitizeProgressState(
  input: Partial<LearningProgressState> | null | undefined
): LearningProgressState {
  if (!input) return getDefaultProgress();

  const completedSet = new Set<number>();
  if (Array.isArray(input.completedLectures)) {
    for (const n of input.completedLectures) {
      if (typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 34) {
        completedSet.add(n);
      }
    }
  }

  const lastOpened =
    typeof input.lastOpenedLecture === 'number' &&
    Number.isInteger(input.lastOpenedLecture) &&
    input.lastOpenedLecture >= 1 &&
    input.lastOpenedLecture <= 34
      ? input.lastOpenedLecture
      : 1;

  const cleanSlides: Record<number, number> = {};
  if (input.lastSlideByLecture && typeof input.lastSlideByLecture === 'object') {
    for (const [k, v] of Object.entries(input.lastSlideByLecture)) {
      const lecNum = Number(k);
      if (
        Number.isInteger(lecNum) &&
        lecNum >= 1 &&
        lecNum <= 34 &&
        typeof v === 'number' &&
        Number.isInteger(v) &&
        v >= 1 &&
        v <= 500
      ) {
        cleanSlides[lecNum] = v;
      }
    }
  }
  if (Object.keys(cleanSlides).length === 0) {
    cleanSlides[1] = 1;
  }

  return {
    completedLectures: Array.from(completedSet).sort((a, b) => a - b),
    lastOpenedLecture: lastOpened,
    lastSlideByLecture: cleanSlides,
    updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : new Date().toISOString(),
  };
}

export function loadProgress(uid?: string | null): LearningProgressState {
  try {
    const key = getProgressStorageKey(uid);
    let raw = window.localStorage.getItem(key);
    if (!raw && !uid) {
      // Fallback migration from legacy single-user key for guest sessions
      raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    }
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return sanitizeProgressState(parsed);
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(state: LearningProgressState, uid?: string | null): void {
  try {
    const key = getProgressStorageKey(uid);
    window.localStorage.setItem(key, JSON.stringify(sanitizeProgressState(state)));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}
