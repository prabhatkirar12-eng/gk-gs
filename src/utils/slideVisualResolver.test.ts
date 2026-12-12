import assert from 'node:assert/strict';
import test from 'node:test';
import catalogData from '../data/wikimediaSlideCatalog.json';
import {
  DIAGRAM_TOPIC_LABELS_HINDI,
  DIAGRAM_WIKIMEDIA_MAP,
  SUBJECT_SLIDE_IMAGES,
  resolveSlideVisual,
} from './slideVisualResolver';
import type { SubjectCategory, VisualDiagramKind } from '../types/lecture';

const ALL_SUBJECTS: SubjectCategory[] = [
  'Polity',
  'History',
  'Geography',
  'Economics',
  'Static GK',
  'Science',
];

test('every subject fallback resolves to a real raster image path under /src/assets/images/', () => {
  for (const subject of ALL_SUBJECTS) {
    const src = SUBJECT_SLIDE_IMAGES[subject];
    assert.ok(src.startsWith('/src/assets/images/slide_'));
    assert.ok(src.endsWith('.jpg'));
  }
});

test('all wikimedia catalog entries use local raster .jpg or .png assets (zero .svg)', () => {
  const entries = Object.values(catalogData) as Array<{ key: string; localSrc?: string }>;
  assert.ok(entries.length >= 100);
  for (const entry of entries) {
    assert.ok(entry.localSrc, `Missing localSrc for ${entry.key}`);
    assert.ok(entry.localSrc.startsWith('/assets/wikimedia/'));
    assert.ok(/\.(jpg|png)$/i.test(entry.localSrc), `Unexpected extension on ${entry.localSrc}`);
  }
});

test('diagram slides resolve to topic-specific Wikimedia 4K assets instead of one subject template', () => {
  const templeVisual = resolveSlideVisual('History', {
    slideNumber: 12,
    type: 'diagram',
    topic: 'मंदिर स्थापत्य',
    title: 'बृहदेश्वर व द्रविड़ मंदिर शैली',
    diagram: {
      kind: 'temple-architecture',
      caption: 'मंदिर निर्माण की तीन प्रमुख भारतीय शैलियाँ',
      highlights: ['द्रविड़ शैली: तंजावुर'],
    },
  });

  const tajVisual = resolveSlideVisual('History', {
    slideNumber: 13,
    type: 'diagram',
    topic: 'मुगल स्थापत्य कला',
    title: 'शाहजहाँ और ताजमहल निर्माण',
    diagram: {
      kind: 'mughal-timeline',
      caption: 'मुगल काल की स्थापत्य उपलब्धियाँ',
      highlights: ['ताजमहल: आगरा'],
    },
  });

  assert.equal(templeVisual.variant, 'stage');
  assert.equal(templeVisual.key, 'hist_brihadisvara');
  assert.equal(tajVisual.key, 'hist_tajmahal');
  assert.notEqual(templeVisual.imageSrc, tajVisual.imageSrc);
  assert.ok(templeVisual.attributionText.includes('Wikimedia Commons'));
});

test('adjacent slides in the same subject vary naturally and stay topic-relevant', () => {
  const s1 = resolveSlideVisual('Science', {
    slideNumber: 4,
    type: 'concept',
    topic: 'मानव हृदय',
    title: 'हृदय के कक्ष और रक्त परिसंचरण',
  });
  const s2 = resolveSlideVisual('Science', {
    slideNumber: 5,
    type: 'concept',
    topic: 'मेंडल के नियम',
    title: 'आनुवंशिकता और मटर के पौधे',
  });

  assert.equal(s1.variant, 'banner');
  assert.equal(s1.key, 'sci_heart');
  assert.equal(s2.key, 'sci_mendel');
  assert.notEqual(s1.imageSrc, s2.imageSrc);
});

test('all 41 VisualDiagramKind values have Hindi labels and Wikimedia entries', () => {
  const kinds = Object.keys(DIAGRAM_TOPIC_LABELS_HINDI) as VisualDiagramKind[];
  assert.equal(kinds.length, 41);
  for (const kind of kinds) {
    assert.ok(DIAGRAM_WIKIMEDIA_MAP[kind], `Missing Wikimedia map for ${kind}`);
  }
});
