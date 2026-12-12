import type { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { sanitizeProgressState } from '../data/loader';
import type { LearningProgressState } from '../types/lecture';

const SERIES_DOC_ID = 'ntpc_2026_27_v2';

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

const profileSyncInFlight = new Map<string, Promise<void>>();
const progressSaveInFlight = new Map<string, Promise<void>>();

export async function syncUserProfile(user: User): Promise<void> {
  const existingPromise = profileSyncInFlight.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const run = (async () => {
    const path = `users/${user.uid}/private/profile`;
    const profileRef = doc(db, 'users', user.uid, 'private', 'profile');

    const safeDisplayName = clampString(
      user.displayName || user.email?.split('@')[0] || 'Student',
      120
    );
    const safeEmail = clampString(user.email || 'user@example.com', 254);
    const safePhoto =
      user.photoURL && user.photoURL.length <= 512 ? user.photoURL : undefined;

    let existsSnap = false;
    try {
      const snap = await getDoc(profileRef);
      existsSnap = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (!existsSnap) {
      try {
        await setDoc(profileRef, {
          uid: user.uid,
          displayName: safeDisplayName,
          email: safeEmail,
          ...(safePhoto ? { photoURL: safePhoto } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } else {
      try {
        await updateDoc(profileRef, {
          displayName: safeDisplayName,
          email: safeEmail,
          ...(safePhoto ? { photoURL: safePhoto } : {}),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  })().finally(() => {
    profileSyncInFlight.delete(user.uid);
  });

  profileSyncInFlight.set(user.uid, run);
  return run;
}

export async function fetchUserCloudProgress(
  uid: string
): Promise<LearningProgressState | null> {
  const path = `users/${uid}/progress/${SERIES_DOC_ID}`;
  const progressRef = doc(db, 'users', uid, 'progress', SERIES_DOC_ID);

  try {
    const snap = await getDoc(progressRef);
    if (!snap.exists()) return null;
    const data = snap.data() as Partial<LearningProgressState>;
    return sanitizeProgressState({
      completedLectures: data.completedLectures,
      lastOpenedLecture: data.lastOpenedLecture,
      lastSlideByLecture: data.lastSlideByLecture,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserCloudProgress(
  uid: string,
  state: LearningProgressState
): Promise<void> {
  const prev = progressSaveInFlight.get(uid) ?? Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(async () => {
      const path = `users/${uid}/progress/${SERIES_DOC_ID}`;
      const progressRef = doc(db, 'users', uid, 'progress', SERIES_DOC_ID);
      const clean = sanitizeProgressState(state);

      const slideMap: Record<string, number> = {};
      for (const [k, v] of Object.entries(clean.lastSlideByLecture)) {
        slideMap[String(k)] = v;
      }

      let existsSnap = false;
      try {
        const snap = await getDoc(progressRef);
        existsSnap = snap.exists();
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }

      if (!existsSnap) {
        try {
          await setDoc(progressRef, {
            uid,
            completedLectures: clean.completedLectures,
            lastOpenedLecture: clean.lastOpenedLecture ?? 1,
            lastSlideByLecture: slideMap,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      } else {
        try {
          await updateDoc(progressRef, {
            completedLectures: clean.completedLectures,
            lastOpenedLecture: clean.lastOpenedLecture ?? 1,
            lastSlideByLecture: slideMap,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    });

  progressSaveInFlight.set(uid, next);
  try {
    await next;
  } finally {
    if (progressSaveInFlight.get(uid) === next) {
      progressSaveInFlight.delete(uid);
    }
  }
}
