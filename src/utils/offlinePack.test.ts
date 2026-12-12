import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeOfflinePackStatus,
  detectInstallPlatform,
  TOTAL_COURSE_LECTURES,
} from './offlinePack.ts';

test('detectInstallPlatform identifies standalone installed state before anything else', () => {
  const mode = detectInstallPlatform({
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8)',
    isStandalone: true,
    isInIframe: true,
    hasNativePrompt: true,
  });
  assert.equal(mode, 'installed');
});

test('detectInstallPlatform distinguishes native Android prompt vs iframe vs manual guides', () => {
  assert.equal(
    detectInstallPlatform({
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/126.0',
      isStandalone: false,
      isInIframe: false,
      hasNativePrompt: true,
    }),
    'android-native'
  );

  assert.equal(
    detectInstallPlatform({
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/126.0',
      isStandalone: false,
      isInIframe: true,
      hasNativePrompt: false,
    }),
    'iframe-open-tab'
  );

  assert.equal(
    detectInstallPlatform({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) Safari/604.1',
      isStandalone: false,
      isInIframe: false,
      hasNativePrompt: false,
    }),
    'ios-safari'
  );

  assert.equal(
    detectInstallPlatform({
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Redmi Note 13) Chrome/126.0',
      isStandalone: false,
      isInIframe: false,
      hasNativePrompt: false,
    }),
    'android-manual'
  );
});

test('computeOfflinePackStatus deduplicates lecture numbers and computes missing list accurately', () => {
  const partial = computeOfflinePackStatus([1, 1, 2, 0, 99, 34, -5], TOTAL_COURSE_LECTURES);
  assert.equal(partial.cachedCount, 3);
  assert.equal(partial.totalCount, 34);
  assert.equal(partial.percentage, 9);
  assert.equal(partial.isFullyOfflineReady, false);
  assert.equal(partial.missingLectures.length, 31);
  assert.equal(partial.missingLectures[0], 3);

  const all34 = Array.from({ length: 34 }, (_, i) => i + 1);
  const full = computeOfflinePackStatus(all34, TOTAL_COURSE_LECTURES);
  assert.equal(full.cachedCount, 34);
  assert.equal(full.percentage, 100);
  assert.equal(full.isFullyOfflineReady, true);
  assert.deepEqual(full.missingLectures, []);
});
