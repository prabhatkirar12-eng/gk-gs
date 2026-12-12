import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_READING_PREFERENCES,
  getReadingStyleTokens,
  resolveEffectiveLayout,
  sanitizeReadingPreferences,
} from './readingLayout.ts';

test('resolveEffectiveLayout follows Android-first responsive rules and explicit device switch', () => {
  assert.equal(resolveEffectiveLayout('auto', 390), 'android');
  assert.equal(resolveEffectiveLayout('auto', 767), 'android');
  assert.equal(resolveEffectiveLayout('auto', 1024), 'laptop');
  assert.equal(resolveEffectiveLayout('auto', 1440), 'laptop');

  assert.equal(resolveEffectiveLayout('android', 1440), 'android');
  assert.equal(resolveEffectiveLayout('laptop', 390), 'laptop');
});

test('sanitizeReadingPreferences falls back safely on invalid values', () => {
  assert.deepEqual(sanitizeReadingPreferences(null), DEFAULT_READING_PREFERENCES);
  assert.deepEqual(
    sanitizeReadingPreferences({
      deviceMode: 'tablet' as never,
      fontScale: 'huge' as never,
      readingTone: 'paper',
    }),
    {
      deviceMode: 'auto',
      fontScale: 'normal',
      readingTone: 'paper',
    }
  );
});

test('getReadingStyleTokens returns distinct scale multipliers and comfortable reading palettes', () => {
  const normalWarm = getReadingStyleTokens('normal', 'warm');
  const xlargePaper = getReadingStyleTokens('xlarge', 'paper');
  const largeContrast = getReadingStyleTokens('large', 'contrast');

  assert.equal(normalWarm.fontScaleMultiplier, 1);
  assert.equal(xlargePaper.fontScaleMultiplier, 1.2);
  assert.equal(xlargePaper.canvasBg, '#FBF7EE');
  assert.equal(largeContrast.inkPrimary, '#0F172A');
});
